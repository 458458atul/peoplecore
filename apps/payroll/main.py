from fastapi import FastAPI
from pydantic import BaseModel
from decimal import Decimal, ROUND_HALF_UP
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS allow karo taaki frontend se call ho sake
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SalaryData(BaseModel):
    basic_salary: float
    hra: float
    allowances: float

def round_currency(value: Decimal) -> float:
    return float(value.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))

@app.post("/api/payroll/calculate")
def calculate_salary(data: SalaryData):
    try:
        # float ko string mein convert karke Decimal banaya (fix)
        basic = Decimal(str(data.basic_salary))
        hra = Decimal(str(data.hra))
        allowances = Decimal(str(data.allowances))
        
        gross = basic + hra + allowances
        tax = gross * Decimal('0.10')  # 10% tax
        net = gross - tax
        
        return {
            "gross_salary": round_currency(gross),
            "total_deductions": round_currency(tax),
            "net_salary": round_currency(net)
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/payroll/health")
def health_check():
    return {"status": "healthy", "service": "payroll-engine"}