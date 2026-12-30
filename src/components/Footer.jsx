export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong>VIJI'S SHOP</strong>
          <p>Shop clothes, accessories and more.</p>
        </div>
        <div>© {new Date().getFullYear()} Viji's Shop</div>
      </div>
    </footer>
  );
}
