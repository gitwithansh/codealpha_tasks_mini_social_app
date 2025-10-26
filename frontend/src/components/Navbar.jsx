import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center bg-blue-500 p-4 text-white">
      <h1 className="font-bold text-xl">Mini Social</h1>
      <div className="space-x-4">
        <Link to="/" className="hover:underline">Feed</Link>
        <Link to="/profile" className="hover:underline">Profile</Link>
      </div>
    </nav>
  );
}
