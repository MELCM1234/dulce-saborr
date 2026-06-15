import { useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

function App() {

  const productosIniciales = [
    {
      id: 1,
      nombre: 'Torta Selva Negra',
      descripcion: 'Chocolate y cerezas',
      precio: 120,
      stock: 5,
      imagen: '/productos/selva.jpg',
    },
    {
      id: 2,
      nombre: 'Cheesecake',
      descripcion: 'Fresa y queso crema',
      precio: 95,
      stock: 8,
      imagen: '/productos/cheesecake.jpg',
    },
    {
      id: 3,
      nombre: 'Cupcakes',
      descripcion: 'Vainilla decorada',
      precio: 15,
      stock: 20,
      imagen: '/productos/cupcakes.jpg',
    },
    {
      id: 4,
      nombre: 'Brownies',
      descripcion: 'Chocolate intenso',
      precio: 12,
      stock: 25,
      imagen: '/productos/brownies.jpg',
    },
    {
      id: 5,
      nombre: 'Donas',
      descripcion: 'Glaseadas',
      precio: 10,
      stock: 30,
      imagen: '/productos/donas.jpg',
    },
    {
      id: 6,
      nombre: 'Torta Tres Leches',
      descripcion: 'Tradicional',
      precio: 100,
      stock: 6,
      imagen: '/productos/tresleches.jpg',
    },
    {
      id: 7,
      nombre: 'Macarons',
      descripcion: 'Sabores variados',
      precio: 8,
      stock: 18,
      imagen: '/productos/macarons.jpg',
    },
    {
      id: 8,
      nombre: 'Muffins',
      descripcion: 'Arándanos',
      precio: 14,
      stock: 15,
      imagen: '/productos/muffins.jpg',
    },
    {
      id: 9,
      nombre: 'Alfajores',
      descripcion: 'Dulce de leche',
      precio: 7,
      stock: 40,
      imagen: '/productos/alfajores.jpg',
    },
    {
      id: 10,
      nombre: 'Tarta de Manzana',
      descripcion: 'Casera',
      precio: 70,
      stock: 4,
      imagen: '/productos/manzana.jpg',
    },
  ];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fortaleza, setFortaleza] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [logueado, setLogueado] = useState(false);

  const [productos, setProductos] =
    useState(productosIniciales);

  const [seccion, setSeccion] =
    useState('dashboard');

  const [nombreNuevo, setNombreNuevo] =
    useState('');

  const [precioNuevo, setPrecioNuevo] =
    useState('');

  const [stockNuevo, setStockNuevo] =
    useState('');

  const [modoRegistro, setModoRegistro] =
    useState(false);

  const [nombreRegistro, setNombreRegistro] =
    useState('');

  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState('');
  const [logsFiltro, setLogsFiltro] = useState('TODOS');

  const generarPDF = () => {

    const doc = new jsPDF();

    doc.text(
      'Reporte de Productos',
      20,
      20,
    );

    autoTable(doc, {
      startY: 30,
      head: [
        ['Producto', 'Precio', 'Stock'],
      ],
      body: productos.map((p) => [
        p.nombre,
        `Bs. ${p.precio}`,
        p.stock,
      ]),
    });

    doc.save(
      'Reporte_Productos.pdf',
    );
  };

  const login = async () => {

    if (email.trim() === '') {

      setMensaje(
        'Ingrese su correo',
      );

      return;
    }

    if (!email.includes('@')) {

      setMensaje(
        'Correo electrónico inválido',
      );

      return;
    }

    if (password.trim() === '') {

      setMensaje(
        'Ingrese su contraseña',
      );

      return;
    }

    if (captcha !== '10') {

      setMensaje(
        'CAPTCHA incorrecto',
      );

      return;
    }

    try {

      const response = await axios.post(
        'http://localhost:3000/auth/login',
        {
          email,
          password,
        },
      );

      localStorage.setItem(
        'token',
        response.data.access_token,
      );
      localStorage.setItem(
  'email',
  response.data.usuario.email,
);

      setMensaje(
        'Bienvenido ' +
        response.data.usuario.nombre,
      );

      setLogueado(true);

    } catch (error) {

      setMensaje(
        'Credenciales incorrectas',
      );

    }
  };

  const registrar = async () => {

    if (nombreRegistro.trim() === '') {

      setMensaje(
        'Ingrese su nombre',
      );

      return;
    }

    if (email.trim() === '') {

      setMensaje(
        'Ingrese un correo',
      );

      return;
    }

    if (!email.includes('@')) {

      setMensaje(
        'Correo inválido',
      );

      return;
    }

    if (password.length < 6) {

      setMensaje(
        'La contraseña debe tener al menos 6 caracteres',
      );

      return;
    }

    try {

      await axios.post(
        'http://localhost:3000/users',
        {
          nombre: nombreRegistro,
          email,
          password,
          rolId: 1,
        },
      );

      setMensaje(
        'Usuario registrado correctamente',
      );

      setModoRegistro(false);

      setNombreRegistro('');
      setEmail('');
      setPassword('');

    } catch (error) {

      setMensaje(
        'No se pudo registrar',
      );

    }
  };

  const evaluarFortaleza = (pass) => {

    if (pass.length < 6) {
      return 'Débil';
    }

    if (
      pass.length >= 8 &&
      /[A-Z]/.test(pass) &&
      /[a-z]/.test(pass) &&
      /\d/.test(pass) &&
      /[^A-Za-z0-9]/.test(pass)
    ) {
      return 'Fuerte';
    }

    return 'Intermedia';
  };

  const agregarProducto = () => {

    if (
      nombreNuevo.trim() === '' ||
      precioNuevo === '' ||
      stockNuevo === ''
    ) {

      alert(
        'Todos los campos son obligatorios',
      );

      return;
    }

    if (Number(precioNuevo) <= 0) {

      alert(
        'El precio debe ser mayor a 0',
      );

      return;
    }

    if (Number(stockNuevo) < 0) {

      alert(
        'El stock no puede ser negativo',
      );

      return;
    }

    const nuevo = {
      id: Date.now(),
      nombre: nombreNuevo,
      descripcion: 'Producto agregado',
      precio: Number(precioNuevo),
      stock: Number(stockNuevo),
      imagen: '/productos/default.jpg',
    };

    setProductos([
      ...productos,
      nuevo,
    ]);

    setNombreNuevo('');
    setPrecioNuevo('');
    setStockNuevo('');
  };

  const eliminarProducto = async (id) => {

    try {

      await axios.delete(
        `http://localhost:3000/products/${id}`,
      );

      setProductos(
        productos.filter(
          (p) => p.id !== id,
        ),
      );

    } catch (error) {

      console.log(error);

    }
  };

  const editarProducto = (id) => {

    const nuevoNombre = prompt(
      'Nuevo nombre del producto:',
    );

    if (!nuevoNombre) {
      return;
    }

    setProductos(
      productos.map((p) =>
        p.id === id
          ? {
              ...p,
              nombre: nuevoNombre,
            }
          : p,
      ),
    );
  };

  const cargarLogs = async () => {
    setLogsLoading(true);
    setLogsError('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/logs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLogs(response.data);
    } catch (error) {
      setLogsError('No se pudieron cargar los registros.');
    } finally {
      setLogsLoading(false);
    }
  };

  const cerrarSesion = async () => {

  try {

    await axios.post(
      'http://localhost:3000/auth/logout',
      {
        email,
      },
    );

  } catch (error) {

    console.log(
      'No se pudo registrar la salida',
    );

  }

  localStorage.removeItem(
    'token',
  );

  setLogueado(false);

  setMensaje('');

  setPassword('');

  setCaptcha('');

  setSeccion('dashboard');
};

  if (logueado) {

    const data = {
      labels: productos.map(
        (p) => p.nombre,
      ),

      datasets: [
        {
          label: 'Stock',
          data: productos.map(
            (p) => p.stock,
          ),
          backgroundColor: '#f48fb1',
        },
      ],
    };

    const thStyle = {
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: 'bold',
      fontSize: '14px',
    };

    const tdStyle = {
      padding: '10px 16px',
      fontSize: '14px',
      color: '#444',
      borderBottom: '1px solid #f0e0e8',
    };

    return (

      <div className="dashboard-layout">

        <aside className="sidebar">

          <h2>
            Dulce Sabor
          </h2>

          <button
            onClick={() =>
              setSeccion(
                'dashboard',
              )
            }
          >
             Dashboard
          </button>

          <button
            onClick={() =>
              setSeccion(
                'productos',
              )
            }
          >
             Productos
          </button>

          <button
            onClick={() =>
              setSeccion(
                'reportes',
              )
            }
          >
             Reportes
          </button>

          <button
            onClick={() => {
              setSeccion('logs');
              cargarLogs();
            }}
          >
             Logs
          </button>

          <button
            onClick={
              cerrarSesion
            }
          >
             Salir
          </button>

        </aside>

        <main className="contenido">

          <h1>
            {mensaje}
          </h1>

          {seccion ===
            'dashboard' && (

            <>

              <h2>
                 Gráfico de Stock
              </h2>

              <div className="grafico">

                <Bar
                  data={data}
                />

              </div>

            </>

          )}

          {seccion === 'productos' && (

            <>

              <h2>
                Productos
              </h2>

              <div
                style={{
                  marginBottom: '20px',
                }}
              >

                <input
                  placeholder="Nombre"
                  value={nombreNuevo}
                  onChange={(e) =>
                    setNombreNuevo(
                      e.target.value,
                    )
                  }
                />

                <input
                  placeholder="Precio"
                  type="number"
                  value={precioNuevo}
                  onChange={(e) =>
                    setPrecioNuevo(
                      e.target.value,
                    )
                  }
                />

                <input
                  placeholder="Stock"
                  type="number"
                  value={stockNuevo}
                  onChange={(e) =>
                    setStockNuevo(
                      e.target.value,
                    )
                  }
                />

                <button
                  onClick={
                    agregarProducto
                  }
                >
                  ➕ Agregar
                </button>

              </div>

              <div className="productos-grid">

                {productos.map(
                  (producto) => (

                  <div
                    key={producto.id}
                    className="producto-card"
                  >

                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      className="producto-imagen"
                    />

                    <h3>
                      {producto.nombre}
                    </h3>

                    <p>
                      {producto.descripcion}
                    </p>

                    <p>
                      Precio:
                      {' '}
                      Bs. {producto.precio}
                    </p>

                    <p>
                      Stock:
                      {' '}
                      {producto.stock}
                    </p>

                    <button
                      onClick={() =>
                        editarProducto(
                          producto.id,
                        )
                      }
                    >
                      ✏️ Editar
                    </button>

                    <button
                      onClick={() =>
                        eliminarProducto(
                          producto.id,
                        )
                      }
                    >
                      🗑️ Eliminar
                    </button>

                  </div>

                ))}

              </div>

            </>

          )}

          {seccion === 'reportes' && (

            <>

              <h2>
                 Reportes
              </h2>

              <button
                className="pdf-btn"
                onClick={generarPDF}
              >
                Descargar PDF
              </button>

            </>

          )}

          {seccion === 'logs' && (
            <>
              <h2> Registros del Sistema</h2>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                {['TODOS', 'INGRESO', 'SALIDA'].map((filtro) => (
                  <button
                    key={filtro}
                    onClick={() => setLogsFiltro(filtro)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '10px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      background: logsFiltro === filtro ? '#d63384' : '#f8d7e8',
                      color: logsFiltro === filtro ? 'white' : '#d63384',
                      transition: '0.2s',
                    }}
                  >
                    {filtro === 'TODOS' ? '🗂 Todos' : filtro === 'INGRESO' ? '🟢 Ingresos' : '🔴 Salidas'}
                  </button>
                ))}
                <button
                  onClick={cargarLogs}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    background: '#fff3cd',
                    color: '#856404',
                    marginLeft: 'auto',
                  }}
                >
                   Actualizar
                </button>
              </div>

              {logsLoading && (
                <p style={{ color: '#d63384', fontStyle: 'italic' }}>Cargando registros...</p>
              )}

              {logsError && (
                <p style={{ color: 'red' }}>{logsError}</p>
              )}

              {!logsLoading && !logsError && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    background: 'white',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}>
                    <thead>
                      <tr style={{ background: '#d63384', color: 'white' }}>
                        <th style={thStyle}>#</th>
                        <th style={thStyle}>Usuario</th>
                        <th style={thStyle}>Evento</th>
                        <th style={thStyle}>Fecha</th>
                        <th style={thStyle}>Hora</th>
                        <th style={thStyle}>IP</th>
                        <th style={thStyle}>Navegador</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs
                        .filter((log) => logsFiltro === 'TODOS' || log.evento === logsFiltro)
                        .map((log, index) => (
                          <tr key={log.id} style={{ background: index % 2 === 0 ? '#fff' : '#fff5f9' }}>
                            <td style={tdStyle}>{index + 1}</td>
                            <td style={tdStyle}>{log.usuario}</td>
                            <td style={tdStyle}>
                              <span style={{
                                padding: '3px 10px',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: 'bold',
                                background: log.evento === 'INGRESO' ? '#d4edda' : '#f8d7da',
                                color: log.evento === 'INGRESO' ? '#155724' : '#721c24',
                              }}>
                                {log.evento === 'INGRESO' ? '🟢 INGRESO' : '🔴 SALIDA'}
                              </span>
                            </td>
                            <td style={tdStyle}>
                              {new Date(log.fechaHora).toLocaleDateString()}
                            </td>
                            <td style={tdStyle}>
                              {new Date(log.fechaHora).toLocaleTimeString()}
                            </td>
                            <td style={tdStyle}>{log.ip || '—'}</td>
                            <td style={tdStyle}>{log.browser || '—'}</td>
                          </tr>
                        ))}
                      {logs.filter((log) => logsFiltro === 'TODOS' || log.evento === logsFiltro).length === 0 && (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: '#aaa' }}>
                            No hay registros para mostrar.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <p style={{ marginTop: '12px', color: '#aaa', fontSize: '13px' }}>
                    Total: {logs.filter((l) => logsFiltro === 'TODOS' || l.evento === logsFiltro).length} registro(s)
                  </p>
                </div>
              )}
            </>
          )}

        </main>

      </div>

    );
  }

  return (

    <div className="login-container">

      <h1>
        Dulce Sabor
      </h1>

      <p>
        Bienvenido
      </p>

      {modoRegistro && (

        <input
          type="text"
          placeholder="Nombre"
          value={nombreRegistro}
          onChange={(e) =>
            setNombreRegistro(
              e.target.value,
            )
          }
        />

      )}

      <input
        type="email"
        placeholder="Correo"
        value={email}
        onChange={(e) =>
          setEmail(
            e.target.value,
          )
        }
      />

      <input
        type="password"
        placeholder="Contraseña"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setFortaleza(evaluarFortaleza(e.target.value));
        }}
      />

      <p>
        Fortaleza:
        {' '}
        {fortaleza}
      </p>

      <label>
        ¿Cuánto es 7 + 3?
      </label>

      <input
        type="text"
        placeholder="Respuesta"
        value={captcha}
        onChange={(e) =>
          setCaptcha(
            e.target.value,
          )
        }
      />

      {!modoRegistro ? (

        <button
          onClick={login}
        >
          Ingresar
        </button>

      ) : (

        <button
          onClick={registrar}
        >
          Registrarse
        </button>

      )}

      <p
        style={{
          marginTop: '20px',
          fontSize: '16px',
          color: '#666',
          textAlign: 'center',
        }}
      >
        {!modoRegistro ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
        {' '}
        <span
          onClick={() => setModoRegistro(!modoRegistro)}
          style={{
            color: '#d63384',
            fontWeight: 'bold',
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: '20px',
            transition: '0.3s',
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#fde2ee';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
        >
          {!modoRegistro ? 'Registrarse' : 'Ingresar'}
        </span>
      </p>

      <h3>
        {mensaje}
      </h3>

    </div>

  );
}

export default App;
