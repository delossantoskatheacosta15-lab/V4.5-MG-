from fastapi import FastAPI,APIRouter
from enum import Enum
from routers import pedidos,usuarios,clientes,productos,control_entradas,pedidos_gestion,guias
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="MG-WEB",
    description="Pedidos MG",
    version="1.2"
)


origins = [

    "http://localhost",
    "http://172.20.20.3:8001",
    "http://localhost:5173",
    "http://192.168.1.3:4001",
    "http://192.168.1.3:4002",
    "http://172.20.100.110",
    "http://172.20.100.110:3000",
    "http://172.20.100.127",
    "http://localhost:3000"

        
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/")
async def root():
    
    return {"message": "Inicio"}

# SOLO RUTAS
app.include_router(pedidos.pedidos)
app.include_router(usuarios.usuarios)
app.include_router(clientes.clientes)
app.include_router(productos.productos)
app.include_router(control_entradas.control_entrada)
app.include_router(pedidos_gestion.pedidos_gestion)
app.include_router(guias.router)


