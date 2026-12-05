export default function DeliveryStrip() {
  return (
    <div className="delivery-strip" aria-label="Local delivery information">
      <span className="delivery-icon" aria-hidden="true">✦</span>
      <span className="delivery-promise">Fast home delivery in <strong>Rewari &amp; Delhi NCR</strong></span>
      <strong className="delivery-speed">2–3 days*</strong>
      <small className="delivery-qualifier">*On minimum order</small>
      <span className="strip-side">5% OFF above ₹699 <span>✳</span></span>
    </div>
  );
}
