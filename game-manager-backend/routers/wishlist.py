from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas import AddGameRequest, GameResponse
from routers.backlog import _to_response
from models import Game

router = APIRouter()

@router.get("/wishlist", response_model=list[GameResponse])
def get_wishlist(db: Session = Depends(get_db)):
    games = db.query(Game).filter(
        Game.status.in_(["wishlist", "waiting_sale"])
    ).order_by(Game.release_date).all()
    return [_to_response(g) for g in games]

# El POST de wishlist es idéntico al de backlog pero con status="wishlist"
# En vez de duplicar código, re-usamos el endpoint de backlog y cambiamos el estado
@router.post("/wishlist", response_model=GameResponse)
async def add_to_wishlist(body: AddGameRequest, db: Session = Depends(get_db)):
    from routers.backlog import add_to_backlog
    game_response = await add_to_backlog(body, db)
    # Cambiar el estado a wishlist
    game = db.query(Game).filter(Game.id == game_response.id).first()
    game.status = "wishlist"
    db.commit()
    return _to_response(game)