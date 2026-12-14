import "./widget.scss";
import { Link } from "react-router-dom";

const Widget = ({ title, value, subtitle, to }) => {
  const content = (
    <div className="widget">
      <div className="widget-top">
        <span className="counter">{value}</span>
        <span className="title">{title}</span>
      </div>
      {subtitle && <span className="subtitle">{subtitle}</span>}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="widget-link">
        {content}
      </Link>
    );
  }

  return content;
};

export default Widget;
