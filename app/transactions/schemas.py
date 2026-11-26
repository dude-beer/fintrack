from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal
from typing import Literal

class TransactionCreate(BaseModel):
    
    title: str = Field(min_length=1, max_length=150)
    category: str = Field(min_length=1, max_length=100)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    type: Literal["income", "expense"]
    
class TransactionResponse(BaseModel):
    
    id:int
    title:str
    category:str
    amount:Decimal
    type:str
    
    model_config = ConfigDict(from_attributes=True)