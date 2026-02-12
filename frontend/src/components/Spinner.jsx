export default function Spinner({ text = 'Loading...' }) {
  return (
    <div className="state-message">
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  );
}
