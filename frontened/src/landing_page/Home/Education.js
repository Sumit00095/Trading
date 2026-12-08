import React from "react";
import { Link } from "react-router-dom";

function Education() {
  return (
    <div className="container my-5 py-4">
      <div className="row align-items-center">
        <div className="col-6 text-center">
          <img
            src="/media/education.svg"
            alt="Varsity Education"
            style={{ width: "85%", maxWidth: "420px" }}
          />
        </div>

        <div className="col-6">
          <h1 className="fs-2 mb-3">Free and Open Market Education</h1>
          <p className="text-muted">
            Varsity, the largest online stock market education book in the world
            covering everything from the basics to advanced trading.
          </p>
          <Link to="/product" className="text-decoration-none d-inline-block mb-4">
            Varsity <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
          </Link>

          <p className="text-muted mt-3">
            TradingQ&amp;A, the most active trading and investment community in
            India for all your market related queries.
          </p>
          <Link to="/support" className="text-decoration-none d-inline-block">
            TradingQ&amp;A <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Education;
