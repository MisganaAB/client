import { Link } from "react-router-dom";
import chef from "../assets/chef.webp";

export default function EmptyMessage({ message, linkTo }) {
  return (
    <div className="emptyMessage-container">
      <img src={chef} alt="chef shrugging" />

      <h4>{message}</h4>
      <Link className="backTo" to={`/${linkTo}`}>
        Back To Menu
      </Link>
    </div>
  );
}
