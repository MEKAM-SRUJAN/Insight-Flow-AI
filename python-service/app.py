import io
import math
from typing import Any, Dict, List

import numpy as np
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="InsightFlow AI Analytics Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _clean_number(val: Any) -> Any:
    if val is None or (isinstance(val, float) and (math.isnan(val) or math.isinf(val))):
        return None
    if isinstance(val, (np.integer,)):
        return int(val)
    if isinstance(val, (np.floating,)):
        return round(float(val), 2)
    return val


def _load_dataframe(content: bytes, filename: str) -> pd.DataFrame:
    lower = filename.lower()
    if lower.endswith(".csv"):
        return pd.read_csv(io.BytesIO(content))
    if lower.endswith(".tsv"):
        return pd.read_csv(io.BytesIO(content), sep="\t")
    if lower.endswith((".xlsx", ".xls")):
        return pd.read_excel(io.BytesIO(content))
    if lower.endswith(".json"):
        return pd.read_json(io.BytesIO(content))
    raise HTTPException(status_code=400, detail=f"Unsupported file format: {filename}")


def analyze_dataframe(df: pd.DataFrame) -> Dict[str, Any]:
    row_count, col_count = df.shape
    missing_cells = int(df.isna().sum().sum())
    duplicate_rows = int(df.duplicated().sum())
    total_cells = row_count * col_count
    quality_score = (
        max(0, round(((total_cells - missing_cells) / total_cells) * 100))
        if total_cells > 0
        else 100
    )

    columns: List[Dict[str, Any]] = []
    numeric_cols: List[str] = []
    categorical_cols: List[str] = []

    for col in df.columns:
        series = df[col]
        null_count = int(series.isna().sum())
        unique_count = int(series.nunique(dropna=True))

        if pd.api.types.is_numeric_dtype(series):
            numeric_cols.append(str(col))
            clean = series.dropna()
            columns.append(
                {
                    "name": str(col),
                    "type": "numeric",
                    "nullCount": null_count,
                    "uniqueCount": unique_count,
                    "min": _clean_number(clean.min()) if not clean.empty else None,
                    "max": _clean_number(clean.max()) if not clean.empty else None,
                    "mean": _clean_number(clean.mean()) if not clean.empty else None,
                    "median": _clean_number(clean.median()) if not clean.empty else None,
                    "sum": _clean_number(clean.sum()) if not clean.empty else None,
                    "topValues": [],
                }
            )
        else:
            categorical_cols.append(str(col))
            vc = series.dropna().astype(str).value_counts().head(6)
            top_values = [{"label": k, "count": int(v)} for k, v in vc.items()]
            columns.append(
                {
                    "name": str(col),
                    "type": "categorical",
                    "nullCount": null_count,
                    "uniqueCount": unique_count,
                    "topValues": top_values,
                }
            )

    correlations: List[Dict[str, Any]] = []
    if len(numeric_cols) >= 2:
        corr_matrix = df[numeric_cols[:8]].corr().fillna(0)
        for i, col_a in enumerate(corr_matrix.columns):
            for col_b in corr_matrix.columns[i + 1 :]:
                score = float(corr_matrix.loc[col_a, col_b])
                correlations.append(
                    {"a": str(col_a), "b": str(col_b), "value": round(score, 2)}
                )
        correlations.sort(key=lambda x: abs(x["value"]), reverse=True)

    insights = [
        f"Dataset contains {row_count:,} rows across {col_count} columns ({len(numeric_cols)} numeric, {len(categorical_cols)} categorical).",
        f"Data completeness score is {quality_score}% with {missing_cells:,} missing cell(s) and {duplicate_rows:,} duplicate row(s).",
    ]
    if numeric_cols:
        first_num = next(c for c in columns if c["name"] == numeric_cols[0])
        if first_num["mean"] is not None:
            insights.append(
                f'Primary metric "{first_num["name"]}" averages {first_num["mean"]:,} (range {first_num["min"]:,} to {first_num["max"]:,}).'
            )
    if correlations and abs(correlations[0]["value"]) >= 0.4:
        top_corr = correlations[0]
        direction = "positive" if top_corr["value"] > 0 else "negative"
        insights.append(
            f'Strongest correlation ({top_corr["value"]}) is a {direction} relationship between "{top_corr["a"]}" and "{top_corr["b"]}".'
        )

    sample_df = df.head(100).replace({np.nan: None})
    sample_rows = [
        {str(k): _clean_number(v) for k, v in row.items()}
        for row in sample_df.to_dict(orient="records")
    ]

    return {
        "rowCount": row_count,
        "columnCount": col_count,
        "columns": columns,
        "summary": {
            "missingCells": missing_cells,
            "duplicateRows": duplicate_rows,
            "qualityScore": quality_score,
        },
        "insights": insights,
        "sampleRows": sample_rows,
        "analysis": {
            "numericColumns": numeric_cols,
            "categoricalColumns": categorical_cols,
            "correlations": correlations[:10],
        },
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "InsightFlow AI Python Analytics"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    try:
        content = await file.read()
        df = _load_dataframe(content, file.filename or "dataset.csv")
        return analyze_dataframe(df)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to analyze file: {exc}") from exc
