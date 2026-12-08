import React from "react";
import { Link } from "react-router-dom";

function Stats() {
  return (
    <div className="container p-3 my-5">
      <div className="row p-4 align-items-center">
        <div className="col-md-6 p-4">
          <h1 className="fs-2 mb-4">Trust with confidence</h1>

          <h2 className="fs-5 fw-semibold">Customer-first always</h2>
          <p className="text-muted mb-4">
            That&apos;s why 1.3+ crore customers trust Zerodha with ₹3.5+ lakh
            crores worth of equity investments.
          </p>

          <h2 className="fs-5 fw-semibold">No spam or gimmicks</h2>
          <p className="text-muted mb-4">
            No gimmicks, spam, &ldquo;gamification&rdquo;, or annoying push
            notifications. High quality apps that you use at your pace, the way
            you like.
          </p>

          <h2 className="fs-5 fw-semibold">The Zerodha universe</h2>
          <p className="text-muted mb-4">
            Not just an app, but a whole ecosystem. Our investments in 30+
            fintech startups offer you tailored services specific to your needs.
          </p>

          <h2 className="fs-5 fw-semibold">Do better with money</h2>
          <p className="text-muted">
            With initiatives like Nudge and Kill Switch, we don&apos;t just
            facilitate transactions, but actively help you do better with your
            money.
          </p>
        </div>

        <div className="col-md-6 p-4 text-center">
          <img
            src="/media/ecosystem.png"
            style={{ width: "100%", maxWidth: "500px" }}
            alt="Zerodha Ecosystem"
          />
          <div className="mt-4 d-flex justify-content-center gap-4">
            <Link to="/product" className="text-decoration-none">
              Explore our products <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
            </Link>
            <Link to="/login" className="text-decoration-none">
              Try Kite demo <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Stats;
