import * as SQLite from 'expo-sqlite';

// Abrir/crear la base de datos
const db = SQLite.openDatabaseSync('skyobserver.db');

// Inicializar las tablas
export const initDatabase = async () => {
  try {
    // Tabla de observaciones
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS observacion (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        fecha_hora TEXT NOT NULL,
        lat REAL,
        lng REAL,
        ubicacion_texto TEXT,
        duracion_seg INTEGER,
        categoria TEXT NOT NULL,
        condiciones_cielo TEXT,
        descripcion TEXT,
        foto_path TEXT,
        audio_path TEXT,
        creado_en TEXT NOT NULL
      );
    `);

    // Tabla de perfil del observador (un solo registro)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS perfil (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        nombre TEXT NOT NULL,
        apellido TEXT NOT NULL,
        matricula TEXT NOT NULL,
        foto_path TEXT,
        frase TEXT
      );
    `);

    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  }
};

// ==================== OPERACIONES DE PERFIL ====================

export const obtenerPerfil = async () => {
  try {
    const result = await db.getAllAsync('SELECT * FROM perfil WHERE id = 1');
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return null;
  }
};

export const guardarPerfil = async (perfil) => {
  try {
    const perfilExistente = await obtenerPerfil();
    
    if (perfilExistente) {
      await db.runAsync(
        `UPDATE perfil SET nombre = ?, apellido = ?, matricula = ?, foto_path = ?, frase = ? WHERE id = 1`,
        [perfil.nombre, perfil.apellido, perfil.matricula, perfil.foto_path, perfil.frase]
      );
    } else {
      await db.runAsync(
        `INSERT INTO perfil (id, nombre, apellido, matricula, foto_path, frase) VALUES (1, ?, ?, ?, ?, ?)`,
        [perfil.nombre, perfil.apellido, perfil.matricula, perfil.foto_path, perfil.frase]
      );
    }
    return true;
  } catch (error) {
    console.error('Error al guardar perfil:', error);
    return false;
  }
};

// ==================== OPERACIONES DE OBSERVACIONES ====================

export const agregarObservacion = async (observacion) => {
  try {
    const result = await db.runAsync(
      `INSERT INTO observacion (
        titulo, fecha_hora, lat, lng, ubicacion_texto, duracion_seg,
        categoria, condiciones_cielo, descripcion, foto_path, audio_path, creado_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        observacion.titulo,
        observacion.fecha_hora,
        observacion.lat,
        observacion.lng,
        observacion.ubicacion_texto,
        observacion.duracion_seg,
        observacion.categoria,
        observacion.condiciones_cielo,
        observacion.descripcion,
        observacion.foto_path,
        observacion.audio_path,
        new Date().toISOString()
      ]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error al agregar observación:', error);
    return null;
  }
};

export const obtenerObservaciones = async (filtros = {}) => {
  try {
    let query = 'SELECT * FROM observacion WHERE 1=1';
    const params = [];

    if (filtros.categoria) {
      query += ' AND categoria = ?';
      params.push(filtros.categoria);
    }

    if (filtros.fechaInicio && filtros.fechaFin) {
      query += ' AND fecha_hora BETWEEN ? AND ?';
      params.push(filtros.fechaInicio, filtros.fechaFin);
    }

    if (filtros.lugar) {
      query += ' AND (ubicacion_texto LIKE ? OR ubicacion_texto LIKE ?)';
      params.push(`%${filtros.lugar}%`, `%${filtros.lugar}%`);
    }

    query += ' ORDER BY fecha_hora DESC';

    const result = await db.getAllAsync(query, params);
    return result;
  } catch (error) {
    console.error('Error al obtener observaciones:', error);
    return [];
  }
};

export const obtenerObservacionPorId = async (id) => {
  try {
    const result = await db.getAllAsync('SELECT * FROM observacion WHERE id = ?', [id]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error al obtener observación:', error);
    return null;
  }
};

export const eliminarObservacion = async (id) => {
  try {
    await db.runAsync('DELETE FROM observacion WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error al eliminar observación:', error);
    return false;
  }
};

// ==================== FUNCIÓN DE BORRADO TOTAL ====================

export const borrarTodo = async () => {
  try {
    await db.runAsync('DELETE FROM observacion');
    await db.runAsync('DELETE FROM perfil');
    console.log('Todos los datos han sido eliminados');
    return true;
  } catch (error) {
    console.error('Error al borrar todos los datos:', error);
    return false;
  }
};

// Obtener estadísticas
export const obtenerEstadisticas = async () => {
  try {
    const totalResult = await db.getAllAsync('SELECT COUNT(*) as total FROM observacion');
    const categorias = await db.getAllAsync(
      'SELECT categoria, COUNT(*) as cantidad FROM observacion GROUP BY categoria'
    );
    
    return {
      total: totalResult[0].total,
      porCategoria: categorias
    };
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return { total: 0, porCategoria: [] };
  }
};

export default db;
