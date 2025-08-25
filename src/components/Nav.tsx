import Link from "next/link";

const Nav = () => {
  return (
    <nav className="h-20">
      <div className="nav-logo">
        <Link href="/">Silhouette</Link>
      </div>
      <div className="nav-links">
        <Link href="/">Index</Link>
        <Link href="/archieve">Archieve</Link>
        <Link href="/contact">Contact</Link>
      </div>
    </nav>
  );
};

export default Nav;
