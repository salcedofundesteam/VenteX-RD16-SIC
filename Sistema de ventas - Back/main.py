from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import random
import uuid
import os

app = FastAPI(
    title="API de Productos y Ventas",
    description="API para gestionar productos y ventas con datos almacenados localmente",
    version="1.0.0"
)
app.mount("/static", StaticFiles(directory="static"), name="static")

class Producto(BaseModel):
    id: str
    nombre: str
    descripcion: str
    precio: float
    categoria: str
    stock: int
    fecha_creacion: str

class Venta(BaseModel):
    id: str
    producto_id: str
    cantidad: int
    precio_unitario: float
    total: float
    fecha_venta: str
    cliente: Optional[str] = None

db_productos = {}
db_ventas = {}

categorias = ["Electrónica", "Hogar", "Ropa", "Alimentos", "Juguetes"]
nombres_productos = [
    "Smartphone Samsung Galaxy", "Televisor LED 50\"", "Laptop Ultradelgada", 
    "Refrigerador Inteligente", "Lavadora Automática", "Cafetera Programable",
    "Zapatillas Deportivas", "Jeans Clásicos", "Camisa Formal", 
    "Chocolate Premium", "Cereal Integral", "Snacks Variados",
    "Muñeca Interactiva", "Juego de Mesa Familiar", "Consola de Videojuegos"
]

for i in range(15):
    producto_id = str(uuid.uuid4())
    producto = {
        "id": producto_id,
        "nombre": nombres_productos[i],
        "descripcion": f"Descripción detallada del producto {nombres_productos[i]}",
        "precio": round(random.uniform(10.0, 1000.0), 2),
        "categoria": random.choice(categorias),
        "stock": random.randint(0, 100),
        "fecha_creacion": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    db_productos[producto_id] = producto

for i in range(30):
    venta_id = str(uuid.uuid4())
    producto_id = random.choice(list(db_productos.keys()))
    cantidad = random.randint(1, 5)
    precio_unitario = db_productos[producto_id]["precio"]
    
    venta = {
        "id": venta_id,
        "producto_id": producto_id,
        "cantidad": cantidad,
        "precio_unitario": precio_unitario,
        "total": round(cantidad * precio_unitario, 2),
        "fecha_venta": (datetime.now().replace(
            day=random.randint(1, 28),
            month=random.randint(1, 12)
        )).strftime("%Y-%m-%d %H:%M:%S"),
        "cliente": f"Cliente-{random.randint(1, 100)}"
    }
    db_ventas[venta_id] = venta

@app.get("/productos", response_model=List[Producto], tags=["Productos"])
async def listar_productos():
    return list(db_productos.values())

@app.get("/productos/{producto_id}", response_model=Producto, tags=["Productos"])
async def obtener_producto(producto_id: str):
    """
    Obtiene un producto específico por su ID
    """
    if producto_id not in db_productos:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return db_productos[producto_id]

@app.post("/productos", response_model=Producto, tags=["Productos"])
async def crear_producto(producto: Producto):
    """
    Crea un nuevo producto
    """
    if producto.id in db_productos:
        raise HTTPException(status_code=400, detail="El producto ya existe")
    db_productos[producto.id] = producto.dict()
    return producto

@app.put("/productos/{producto_id}", response_model=Producto, tags=["Productos"])
async def actualizar_producto(producto_id: str, producto: Producto):
    """
    Actualiza un producto existente
    """
    if producto_id not in db_productos:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    producto.id = producto_id
    db_productos[producto_id] = producto.dict()
    return producto

@app.delete("/productos/{producto_id}", tags=["Productos"])
async def eliminar_producto(producto_id: str):
    """
    Elimina un producto existente
    """
    if producto_id not in db_productos:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    del db_productos[producto_id]
    return {"mensaje": "Producto eliminado correctamente"}

@app.get("/ventas", response_model=List[Venta], tags=["Ventas"])
async def listar_ventas():
    return list(db_ventas.values())

@app.get("/ventas/{venta_id}", response_model=Venta, tags=["Ventas"])
async def obtener_venta(venta_id: str):
    if venta_id not in db_ventas:
        raise HTTPException(status_code=404, detail="Venta no encontrada")
    return db_ventas[venta_id]

@app.post("/ventas", response_model=Venta, tags=["Ventas"])
async def crear_venta(venta: Venta):
    if venta.producto_id not in db_productos:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    
    producto = db_productos[venta.producto_id]
    if producto["stock"] < venta.cantidad:
        raise HTTPException(status_code=400, detail="Stock insuficiente")
    
    producto["stock"] -= venta.cantidad
    
    venta_dict = venta.dict()
    venta_dict["total"] = venta.cantidad * venta.precio_unitario
    db_ventas[venta.id] = venta_dict
    
    return venta

@app.get("/estadisticas/productos", tags=["Estadísticas"])
async def estadisticas_productos():
    total_productos = len(db_productos)
    valor_inventario = sum(p["precio"] * p["stock"] for p in db_productos.values())
    productos_sin_stock = sum(1 for p in db_productos.values() if p["stock"] == 0)
    
    productos_por_categoria = {}
    for producto in db_productos.values():
        categoria = producto["categoria"]
        if categoria not in productos_por_categoria:
            productos_por_categoria[categoria] = 0
        productos_por_categoria[categoria] += 1
    
    return {
        "total_productos": total_productos,
        "valor_inventario": round(valor_inventario, 2),
        "productos_sin_stock": productos_sin_stock,
        "productos_por_categoria": productos_por_categoria
    }

@app.get("/estadisticas/ventas", tags=["Estadísticas"])
async def estadisticas_ventas():
    total_ventas = len(db_ventas)
    ingresos_totales = sum(v["total"] for v in db_ventas.values())
    
    ventas_por_producto = {}
    for venta in db_ventas.values():
        producto_id = venta["producto_id"]
        if producto_id not in ventas_por_producto:
            ventas_por_producto[producto_id] = {
                "nombre": db_productos[producto_id]["nombre"],
                "unidades_vendidas": 0,
                "ingresos": 0
            }
        ventas_por_producto[producto_id]["unidades_vendidas"] += venta["cantidad"]
        ventas_por_producto[producto_id]["ingresos"] += venta["total"]
    
    top_productos = sorted(
        ventas_por_producto.items(), 
        key=lambda x: x[1]["unidades_vendidas"], 
        reverse=True
    )[:5]
    
    return {
        "total_ventas": total_ventas,
        "ingresos_totales": round(ingresos_totales, 2),
        "top_productos_vendidos": [
            {
                "id": id,
                "nombre": info["nombre"],
                "unidades_vendidas": info["unidades_vendidas"],
                "ingresos": round(info["ingresos"], 2)
            } for id, info in top_productos
        ]
    }

@app.get("/estadisticas/ventas/mensual", tags=["Estadísticas"])
async def ventas_mensuales():
    ventas_por_mes = {}
    
    for venta in db_ventas.values():
        fecha = datetime.strptime(venta["fecha_venta"], "%Y-%m-%d %H:%M:%S")
        mes_key = f"{fecha.year}-{fecha.month:02d}"
        
        if mes_key not in ventas_por_mes:
            ventas_por_mes[mes_key] = {
                "mes": mes_key,
                "total_ventas": 0,
                "ingresos": 0,
                "productos_vendidos": 0
            }
        
        ventas_por_mes[mes_key]["total_ventas"] += 1
        ventas_por_mes[mes_key]["ingresos"] += venta["total"]
        ventas_por_mes[mes_key]["productos_vendidos"] += venta["cantidad"]
    
    return list(ventas_por_mes.values())

@app.get("/", response_class=HTMLResponse)
async def get_dashboard():
    with open("static/index.html", "r") as file:
        return HTMLResponse(content=file.read())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)