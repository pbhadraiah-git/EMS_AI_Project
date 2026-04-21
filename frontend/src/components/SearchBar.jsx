export default function SearchBar({ value, onChange, onSubmit, disabled }) {
  return (
    <form className="search-bar" onSubmit={onSubmit}>
      <label className="search-field">
        Search employees
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Name, email, or department"
          maxLength={100}
        />
      </label>
      <button className="icon-button" type="submit" disabled={disabled} aria-label="Run search" title="Run search">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M10.7 18a7.3 7.3 0 1 1 5.2-2.2l4.1 4.1-1.4 1.4-4.1-4.1A7.2 7.2 0 0 1 10.7 18Zm0-2a5.3 5.3 0 1 0 0-10.6 5.3 5.3 0 0 0 0 10.6Z" />
        </svg>
      </button>
    </form>
  );
}

