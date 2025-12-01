# Proyecto Gestor de Tareas

Este proyecto es un gestor de tareas con frontend en Vue.j y backend en Node.js con Express, utilizando MySQL como base de datos. 
---

## Tecnologías usadas

**Backend:**
- API REST con Node.js
- Express 
- MySQL
- JavaScript

**Frontend:**
- Vue.js
- Tailwind CSS
- JavaScript

---

## Requisitos previos

Antes de ejecutar el proyecto, asegúrate de tener instalados:

- Node.js y npm
- MySQL

---

## Configuración de la base de datos

1. Crea una base de datos en MySQL para el proyecto.
2. En la carpeta del backend, renombra el archivo `.env.example` a `.env`.
3. Modifica el archivo `.env` con los datos de tu base de datos y ajustar si es necesario:
```
PORT=3000
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ferens_tasks
DB_LOGGING=false
```
## Instalación
Navega a la carpeta del backend
```
cd backend
```
Instala las dependencias
```
npm install
```
## Ejecuta el servidor
```
npm run dev
```
La API quedará en http://localhost:3000

## Ejecutar Frontend
Navega a la carpeta del frontend
```
cd frontend
```
Instala las dependencias
```
npm install
```
## Ejecuta el servidor
```
npm run dev
```
El frontend quedará corriendo en http://localhost:5173 

## Tiempo estimado invertido
- Desarrollo del backend: 4 horas
- Desarrollo del frontend: 8 horas