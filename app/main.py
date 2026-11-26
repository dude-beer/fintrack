
from pathlib import Path
from decimal import Decimal

from fastapi import FastAPI, Depends, HTTPException
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.database.connection import Base, engine, get_db
from app.transactions.models import Transaction
from app.transactions.schemas import (
    TransactionCreate,
    TransactionResponse
)


app = FastAPI(
    title="FinTrack API",
    description="Personal Finance Management System",
    version="1.0.0"
)


# Создаём таблицы
Base.metadata.create_all(bind=engine)


@app.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):

    transactions = (
        db.query(Transaction)
        .order_by(Transaction.created_at.desc())
        .all()
    )

    income = sum(
        (t.amount for t in transactions if t.type == "income"),
        Decimal("0.00")
    )

    expenses = sum(
        (t.amount for t in transactions if t.type == "expense"),
        Decimal("0.00")
    )

    balance = income - expenses

    return {
        "balance": balance,
        "income": income,
        "expenses": expenses,
        "transactions": [
            {
                "id": t.id,
                "title": t.title,
                "category": t.category,
                "amount": t.amount,
                "type": t.type
            }
            for t in transactions
        ]
    }


@app.post(
    "/api/transactions",
    response_model=TransactionResponse
)
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):

    new_transaction = Transaction(
        title=transaction.title,
        category=transaction.category,
        amount=transaction.amount,
        type=transaction.type
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


frontend_path = Path(__file__).resolve().parent.parent / "frontend"

app.mount(
    "/",
    StaticFiles(directory=frontend_path, html=True),
    name="frontend"
)
