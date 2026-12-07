export default function DeliveryStrip() {
  return (
    <div className="delivery-strip" aria-label="Local delivery information">
      <span className="delivery-icon" aria-hidden="true">✦</span>
      <span className="delivery-speed">1 Day delivery in
        <strong className="delivery-promise"> Rewari &amp; Delhi NCR</strong>
      </span>
      <small className="delivery-qualifier">*On minimum order</small>
      <span className="delivery-icon" aria-hidden="true">✦</span>
      <span className="strip-side">5% OFF above ₹699 <span>✳</span></span>
    </div>
  );
}
