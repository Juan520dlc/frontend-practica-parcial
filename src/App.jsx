import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
  const [vista, setVista] = useState('registro'); 
  const [nombre, setNombre] = useState('');
  const [idUsuario, setIdUsuario] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [animando, setAnimando] = useState(false);
  const [ranking, setRanking] = useState([]);

  const registrarUsuario = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/registrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMensaje(`¡Registrado! Tu ID de acceso es: ${data.id}`);
      setNombre('');
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    }
  };

  const registrarVisita = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/sumar-visitas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: idUsuario, puntos: 1 })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      setMensaje(`¡Visita registrada! Total de visitas: ${data.visitas}`);
      setIdUsuario('');
      
      setAnimando(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#764ba2', '#667eea', '#ffffff']
      });
      setTimeout(() => setAnimando(false), 600);
      
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    }
  };

  const obtenerRanking = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ranking`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setRanking(data);
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    }
  };

  useEffect(() => {
    if (vista === 'ranking') {
      obtenerRanking();
    }
  }, [vista]);

  return (
    <div className="container">
      <div className={`card ${animando ? 'pulse-animation' : ''}`}>
        <div className="tabs">
          <button 
            className={vista === 'registro' ? 'active' : ''} 
            onClick={() => {setVista('registro'); setMensaje('');}}
          >
            Registro
          </button>
          <button 
            className={vista === 'login' ? 'active' : ''} 
            onClick={() => {setVista('login'); setMensaje('');}}
          >
            Visita
          </button>
          <button 
            className={vista === 'ranking' ? 'active' : ''} 
            onClick={() => {setVista('ranking'); setMensaje('');}}
          >
            Ranking
          </button>
        </div>

        {vista === 'registro' && (
          <form onSubmit={registrarUsuario} className="form">
            <h2>Nuevo Usuario</h2>
            <input 
              type="text" 
              placeholder="Tu Nombre" 
              value={nombre} 
              onChange={e => setNombre(e.target.value)} 
              required 
            />
            <button type="submit">Crear Cuenta</button>
          </form>
        )}

        {vista === 'login' && (
          <form onSubmit={registrarVisita} className="form">
            <h2>Registrar Visita</h2>
            <input 
              type="number" 
              placeholder="Ingresa tu ID de Usuario" 
              value={idUsuario} 
              onChange={e => setIdUsuario(e.target.value)} 
              required 
            />
            <button type="submit">Ingresar y Sumar Visita</button>
          </form>
        )}

        {vista === 'ranking' && (
          <div className="form">
            <h2>Top 10 Visitas</h2>
            <table className="tabla-ranking">
              <thead>
                <tr>
                  <th>Pos</th>
                  <th>Nombre</th>
                  <th>Visitas</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((usuario, index) => (
                  <tr key={usuario.id}>
                    <td>{index + 1}</td>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.visitas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={obtenerRanking} className="btn-refresh">Actualizar</button>
          </div>
        )}

        {mensaje && <div className="mensaje">{mensaje}</div>}
      </div>
    </div>
  );
}

export default App;