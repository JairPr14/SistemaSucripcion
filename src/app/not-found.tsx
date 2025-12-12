export default function NotFound() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      textAlign: 'center',
      padding: '2rem',
      backgroundColor: 'var(--color-bg-primary)',
      color: 'var(--color-text-primary)'
    }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>404</h1>
      <h2 style={{ marginBottom: '1rem' }}>Página no encontrada</h2>
      <p style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
        Lo sentimos, la página que buscas no existe.
      </p>
      <a href="/" style={{
        backgroundColor: 'var(--color-primary)',
        color: 'white',
        padding: '0.75rem 1.5rem',
        borderRadius: '4px',
        textDecoration: 'none',
        fontWeight: '500',
        cursor: 'pointer'
      }}>
        Volver al inicio
      </a>
    </div>
  );
}
