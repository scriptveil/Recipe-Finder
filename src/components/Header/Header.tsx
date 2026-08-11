import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Header.css";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function Header({ searchQuery, onSearchChange }: HeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <nav className="app-header__nav">
        <Link to="/" className="app-header__brand">
          🍲 Recipe Finder
        </Link>
        <Link to="/">Home</Link>
        <Link to="/favourites">Favourites</Link>
      </nav>

      <form
        className="app-header__search"
        onSubmit={(event) => event.preventDefault()}
        role="search"
      >
        <input
          type="search"
          placeholder="Search recipes…"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </form>

      <div className="app-header__account">
        {user ? (
          <>
            <span className="app-header__email">{user.email}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/auth">Login</Link>
        )}
      </div>
    </header>
  );
}
