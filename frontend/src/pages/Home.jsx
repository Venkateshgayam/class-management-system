import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-card">
        <h1>Home Page</h1>
        <div className="home-buttons">
          <button className="home-btn home-btn-primary" onClick={() => navigate("/login", { replace: true })}>
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;