
function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>About ShopEase</h1>
        <p>Your trusted destination for smart and simple online shopping.</p>
      </section>

      <section className="about-content">
        <h2>Who We Are</h2>
        <p>
          ShopEase is an online shopping platform designed to make your
          shopping experience simple, convenient and enjoyable.
          We bring quality products together in one place.
        </p>

        <h2>Our Mission</h2>
        <p>
          Our mission is to provide a smooth shopping experience with
          quality products, affordable prices and reliable service.
        </p>

        <h2>Why Choose ShopEase?</h2>
        <div className="about-features">
          <div>🛍️ <h3>Quality Products</h3><p>Products for your everyday needs.</p></div>
          <div>🚚 <h3>Easy Shopping</h3><p>A simple and convenient experience.</p></div>
          <div>💙 <h3>Customer First</h3><p>Your satisfaction matters to us.</p></div>
        </div>
      </section>
    </div>
  );
}

export default About;
