# Sistema Integral de Barbería y Estética — Sistemas Simples VE

Prototipo SaaS comercial 100 % frontend, interactivo y ejecutable localmente con persistencia compartida en `localStorage`. Adaptable a **Barberías** o **Estudios de Uñas / Manicura** desde el módulo de Configuración sin modificar código fuente.

## Interfaces conectadas

- **`/` (Selector inicial):** acceso rápido a las tres interfaces y cambio instantáneo de rubro (Barbería / Manicura).
- **`/cliente` (Aplicación del cliente):** navegación inferior fija (*Inicio, Servicios, Citas, Club, Perfil*), catálogo de servicios/suscripciones (29 €/mes)/bonos, reserva paso a paso con calendario azul anti-solapamientos, tarjeta digital de fidelización (+10 pts sin duplicados) y QR individual.
- **`/administracion` (Panel administrativo):** Dashboard en tiempo real (100 suscriptores iniciales a 29 € = 2.900 € MRR y 354 cortes mensuales calculados dinámicamente), Agenda diaria/semanal/mensual, Clientes con línea de tiempo, Recuperación de inactivos con notificaciones en vivo hacia `/cliente`, Suscripciones, Gestión comercial, Marketing con mapa esquemático, Reportes con Recharts y Configuración.
- **`/terminal` (Autoservicio presencial):** interfaz táctil vertical con identificación QR simulada, check-in con confirmación verde en vivo, consulta de Club y nueva reserva.

## Ejecución local

```bash
npm install
npm run dev
```

Para generar el archivo HTML autónomo (`dist/index.html`):

```bash
npm run build
```
