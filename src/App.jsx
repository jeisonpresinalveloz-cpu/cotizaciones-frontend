import { useState, useEffect } from 'react';
import './index.css'; // Importamos los estilos que acabamos de crear

function App() {
  // 1. Estados para listar las cotizaciones
  const [cotizaciones, setCotizaciones] = useState([]);

  // 2. Estados para los campos del formulario
  const [cliente, setCliente] = useState('');
  const [producto, setProducto] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [precio, setPrecio] = useState('');

  // Función para traer datos (GET)
  const cargarCotizaciones = async () => {
    try {
      const respuesta = await fetch('http://localhost:3000/api/cotizaciones');
      const datos = await respuesta.json();
      if (datos.exito) {
        setCotizaciones(datos.data);
      }
    } catch (error) {
      console.error("Error conectando con el backend:", error);
    }
  };

  useEffect(() => {
    cargarCotizaciones();
  }, []);

  // 3. Función para guardar una nueva cotización (POST)
  const guardarCotizacion = async (e) => {
    e.preventDefault(); // Evita que la página se recargue al darle al botón submit

    // Calculamos el total matemáticamente
    const totalCalculado = cantidad * precio;

    // Armamos el JSON exactamente como lo pide nuestro backend
    const nuevaCotizacion = {
      cliente: cliente,
      total: totalCalculado,
      detalles: [
        {
          producto: producto,
          cantidad: Number(cantidad),
          precioUnitario: Number(precio)
        }
      ]
    };

    try {
      const respuesta = await fetch('http://localhost:3000/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaCotizacion)
      });

      if (respuesta.ok) {
        // Si se guardó bien, volvemos a cargar la lista para que aparezca
        cargarCotizaciones();
        
        // Limpiamos el formulario dejándolo en blanco
        setCliente('');
        setProducto('');
        setCantidad(1);
        setPrecio('');
      }
    } catch (error) {
      console.error("Error al guardar:", error);
    }
  };

  return (
    <div className="contenedor">
      <h1>Sistema de Cotizaciones 📝</h1>
      
      {/* SECCIÓN DEL FORMULARIO */}
      <form onSubmit={guardarCotizacion}>
        <div className="grupo-input">
          <label>Nombre del Cliente:</label>
          <input 
            type="text" 
            value={cliente} 
            onChange={(e) => setCliente(e.target.value)} 
            required 
            placeholder="Ej. Empresa XYZ"
          />
        </div>

        <div className="grupo-input">
          <label>Descripción del Servicio/Producto:</label>
          <input 
            type="text" 
            value={producto} 
            onChange={(e) => setProducto(e.target.value)} 
            required 
            placeholder="Ej. Desarrollo Web"
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <div className="grupo-input" style={{ flex: 1 }}>
            <label>Cantidad:</label>
            <input 
              type="number" 
              min="1"
              value={cantidad} 
              onChange={(e) => setCantidad(e.target.value)} 
              required 
            />
          </div>
          
          <div className="grupo-input" style={{ flex: 1 }}>
            <label>Precio Unitario ($):</label>
            <input 
              type="number" 
              step="0.01"
              value={precio} 
              onChange={(e) => setPrecio(e.target.value)} 
              required 
              placeholder="0.00"
            />
          </div>
        </div>

        <button type="submit">Generar y Guardar Cotización</button>
      </form>

      {/* SECCIÓN DE LA LISTA */}
      <h2>Cotizaciones Registradas</h2>
      
      {cotizaciones.length === 0 ? (
        <p>No hay cotizaciones registradas aún.</p>
      ) : (
        <ul>
          {cotizaciones.map((cotizacion) => (
            <li key={cotizacion._id} className="tarjeta-cotizacion">
              <div>
                <strong>{cotizacion.cliente}</strong>
                <div style={{ color: '#666', fontSize: '0.9em', marginTop: '5px' }}>
                  {cotizacion.detalles[0]?.cantidad}x {cotizacion.detalles[0]?.producto}
                </div>
              </div>
              <div className="precio-total">
                ${cotizacion.total}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App;