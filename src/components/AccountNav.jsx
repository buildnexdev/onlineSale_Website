import { NavLink } from 'react-router-dom';

export default function AccountNav() {
  const links = [
    ['/account', 'Profile'],
    ['/orders', 'Orders'],
    ['/wallet', 'Wallet'],
    ['/refer', 'Refer & earn'],
  ];
  return (
    <nav className="account-nav">
      {links.map(([to, label]) => (
        <NavLink key={to} to={to} end={to === '/account'}>{label}</NavLink>
      ))}
    </nav>
  );
}
