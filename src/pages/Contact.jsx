
function Contact() {
  return (
    <div className="contact-page">

      <section className="contact-hero">
        <h1>Contact Us</h1>
        <p>We are always happy to help you. Get in touch with ShopEase!</p>
      </section>

      <section className="contact-container">

        <div className="contact-info">
          <h2>Get In Touch</h2>
          <p>
            Have questions about our products or orders?
            Contact our support team and we will be happy to assist you.
          </p>

          <div className="contact-detail">
            <span>📧</span>
            <div>
              <h3>Email Us</h3>
              <p>support@shopease.com</p>
            </div>
          </div>

          <div className="contact-detail">
            <span>📞</span>
            <div>
              <h3>Call Us</h3>
              <p>+91 98765 43210</p>
            </div>
          </div>

          <div className="contact-detail">
            <span>📍</span>
            <div>
              <h3>Our Location</h3>
              <p>Chennai, Tamil Nadu, India</p>
            </div>
          </div>
        </div>

        <div className="contact-form-section">
          <h2>Send Us a Message</h2>

          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you! Your message has been received.");
              e.target.reset();
            }}
          >
            <input
              type="text"
              placeholder="Your Name"
              required
            />

            <input
              type="email"
              placeholder="Your Email"
              required
            />

            <input
              type="text"
              placeholder="Subject"
              required
            />

            <textarea
              placeholder="Write your message..."
              rows="5"
              required
            />

            <button type="submit">Send Message</button>
          </form>
        </div>

      </section>
    </div>
  );
}

export default Contact;
