const Loader = ({ label = "Loading..." }) => (
  <div className="loader-wrap" role="status" aria-live="polite">
    <div className="loader" />
    <p>{label}</p>
  </div>
);

export default Loader;

