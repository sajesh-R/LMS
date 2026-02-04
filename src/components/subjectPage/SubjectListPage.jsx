import React from "react";
import { useNavigate } from "react-router-dom";
import { FaStar, FaHome } from "react-icons/fa";
import "./SubjectListPage.scss";

const subjectsData = [
  {
    id: "earth-and-its-neighbours",
    title: "Earth and Its Neighbours",
    subject: "science",
    missionsActive: 7,
    icon: "👩‍🔬",
  },
  {
    id: "sky-stars-constellations",
    title: "The Sky, Stars and Constellations",
    subject: "science",
    missionsActive: 5,
    icon: "🌌",
  },
    {
    id: "numbers-and-operations",
    title: "Numbers and Operations",
    subject: "science",
    missionsActive: 5,
    icon: "🌌",
  },
  // Add more subjects here
];

const SubjectListPage = () => {
  const navigate = useNavigate();

  return (
    <main className="subject-list-page" role="main">
      <header className="page-header">
        <button
          className="back-btn"
          aria-label="Go back"
          onClick={() => navigate(-1)}
        >
          ←
        </button>
        <div className="page-title-container">
          <FaStar className="page-icon" />
          <h1 className="page-title">FunLearn Jr.</h1>
          <p className="page-subtitle">Class 4 ICSE</p>
        </div>
        <button
          className="home-btn"
          aria-label="Go to home"
          onClick={() => navigate("/")}
        >
          <FaHome />
        </button>
      </header>

      <nav className="breadcrumb">
        <button onClick={() => navigate("/grade-setup")} className="breadcrumb-btn">
          Grade Setup
        </button>
        <button onClick={() => navigate("/subjects")} className="breadcrumb-btn">
          Subjects
        </button>
      </nav>

      <section className="mission-board">
        <h2 className="mission-board-title">
          Mission Board: Earth and Its Neighbours
          <span className="missions-active-badge">7 Missions Active</span>
        </h2>
      </section>

      <ul className="subject-list" role="list" aria-label="List of science subjects">
        {subjectsData.map((subject, index) => (
          <li
            key={subject.id}
            className="subject-list-item"
            tabIndex={0}
            role="button"
            aria-pressed="false"
            onClick={() => navigate(`/subject/${subject.subject}/${subject.id}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(`/subject/${subject.subject}/${subject.id}`);
              }
            }}
          >
            <div className="subject-number">{index + 1}</div>
            <div className="subject-icon" aria-hidden="true">{subject.icon}</div>
            <div className="subject-info">
              <h3 className="subject-title">{subject.title}</h3>
              <p className="subject-subtitle">Mission Lesson</p>
            </div>
          </li>
        ))}
      </ul>

      <footer className="page-footer">
        <nav className="footer-nav">
          <button className="footer-btn active">Missions</button>
          <button className="footer-btn">Prizes</button>
          <button className="footer-btn">Stats</button>
          <button className="footer-btn">Me</button>
        </nav>
        <p className="footer-note">
          This app was developed by another user. It may be inaccurate or unsafe.{" "}
          <a href="https://support.google.com/legal/troubleshooter/1114905" target="_blank" rel="noreferrer">
            Report legal issue
          </a>
        </p>
      </footer>
    </main>
  );
};

export default SubjectListPage;