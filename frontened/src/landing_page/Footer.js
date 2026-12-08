import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer border-top mt-5">
      <div className="container py-5">
        <div className="row gy-4">
          <div className="col-md-3">
            <img
              src="media/logo.svg"
              alt="Zerodha Logo"
              className="footer-logo mb-3"
            />
            <p className="footer-copy">
              &copy; 2010 - 2026, Zerodha Broking Ltd.
              <br />
              All rights reserved.
            </p>
          </div>

          <div className="col-md-3 col-6">
            <h6 className="footer-heading">Company</h6>
            <ul className="footer-links">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/product">Products</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              <li><Link to="/signup">Referral programme</Link></li>
              <li><Link to="/about">Careers</Link></li>
              <li><Link to="/product">Zerodha.tech</Link></li>
              <li><Link to="/about">Press &amp; media</Link></li>
              <li><Link to="/about">Zerodha Cares (CSR)</Link></li>
            </ul>
          </div>

          <div className="col-md-3 col-6">
            <h6 className="footer-heading">Support</h6>
            <ul className="footer-links">
              <li><Link to="/support">Contact us</Link></li>
              <li><Link to="/support">Support portal</Link></li>
              <li><Link to="/support">Z-Connect blog</Link></li>
              <li><Link to="/pricing">List of charges</Link></li>
              <li><Link to="/support">Downloads &amp; resources</Link></li>
            </ul>
          </div>

          <div className="col-md-3 col-6">
            <h6 className="footer-heading">Account</h6>
            <ul className="footer-links">
              <li><Link to="/signup">Open an account</Link></li>
              <li><Link to="/login">Fund transfer</Link></li>
              <li><Link to="/login">60 day challenge</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-disclaimer mt-5 pt-4 border-top">
          <p>
            Zerodha Broking Ltd.: Member of NSE, BSE &amp; MCX – SEBI
            Registration no.: INZ000031633. CDSL/NSDL: Depository services
            through Zerodha Broking Ltd. – SEBI Registration no.:
            IN-DP-431-2019. Commodity Trading through Zerodha Commodities Pvt.
            Ltd. MCX: 46025; NSE-50001 – SEBI Registration no.: INZ000038238.
            Registered Address: Zerodha Broking Ltd., #153/154, 4th Cross,
            Dollars Colony, Opp. Clarence Public School, J.P Nagar 4th Phase,
            Bengaluru - 560078, Karnataka, India.
          </p>
          <p>
            Investments in securities market are subject to market risks; read
            all the related documents carefully before investing.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
