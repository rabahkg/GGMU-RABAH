import React, { useState, useEffect } from 'react';
import { FaTrophy, FaUserAlt, FaStar, FaGlobeAmericas, FaAward, FaMedal, FaTshirt } from 'react-icons/fa';
import './Museum.css';

const Museum = () => {
  const [trophies, setTrophies] = useState([]);
  const [dressingRoom, setDressingRoom] = useState([]);
  const [activeTab, setActiveTab] = useState('trophies');

  useEffect(() => {
    const iconMap = {
      '🏆': <FaTrophy />,
      '⭐': <FaStar />,
      '🥇': <FaMedal />,
      '🏅': <FaAward />,
      '🌟': <FaTrophy />,
      '🌍': <FaGlobeAmericas />
    };

    fetch('/api/museum/trophies')
      .then(res => res.json())
      .then(data => {
        setTrophies(data.map(t => ({ ...t, icon: iconMap[t.icon] || <FaTrophy /> })));
      })
      .catch(err => console.error('Error fetching trophies:', err));

    fetch('/api/museum/dressing-room')
      .then(res => res.json())
      .then(data => setDressingRoom(data))
      .catch(err => console.error('Error fetching dressing room:', err));
  }, []);

  return (
    <div className="museum-page">
      <div className="page-hero museum-hero">
        <div className="museum-hero-bg" />
        <div className="page-hero-content container">
          <span className="label">History & Heritage</span>
          <h1>TROPHY HALL <span>& DRESSING ROOM</span></h1>
          <p>Explore the glorious history of Manchester United and walk in the footsteps of legends.</p>
        </div>
      </div>

      <section className="section museum-content">
        <div className="container">
          <div className="museum-tabs">
            <button 
              className={`tab-btn ${activeTab === 'trophies' ? 'active' : ''}`}
              onClick={() => setActiveTab('trophies')}
            >
              <FaTrophy /> Trophy Room
            </button>
            <button 
              className={`tab-btn ${activeTab === 'dressing' ? 'active' : ''}`}
              onClick={() => setActiveTab('dressing')}
            >
              <FaTshirt /> Dressing Room
            </button>
          </div>

          {activeTab === 'trophies' && (
            <div className="trophy-hall-section">
              <div className="trophy-grid">
                {trophies.map(trophy => (
                  <div key={trophy.id} className="trophy-card">
                    <div className="trophy-icon">{trophy.icon}</div>
                    <div className="trophy-count">{trophy.count}</div>
                    <h3>{trophy.name}</h3>
                    <p>{trophy.description}</p>
                    <div className="trophy-years">{trophy.years}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'dressing' && (
            <div className="dressing-room-section">
              <div className="section-header">
                <span className="label">First Team</span>
                <h2>PLAYERS' DRESSING ROOM</h2>
                <p>Get a rare glimpse into the inner sanctum where the players prepare for matchday.</p>
              </div>

              <div className="locker-grid">
                {dressingRoom.map(item => (
                  <div key={item.id} className="locker-card">
                    <div className="locker-top">
                      <span className="locker-number">{item.number}</span>
                      <span className="locker-pos">{item.position}</span>
                    </div>
                    <div className="locker-main">
                      <h3>{item.player}</h3>
                      <div className="locker-nationality">{item.nationality}</div>
                    </div>
                    <div className="locker-footer">
                      {item.locker}
                    </div>
                    <div className="locker-jersey-decor"><FaTshirt /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section-sm museum-info">
        <div className="container">
          <div className="museum-cta-card">
            <div className="m-cta-text">
              <h2>BOOK A GUIDED TOUR</h2>
              <p>Experience the full stadium tour including the players' tunnel, press room, and pitchside.</p>
            </div>
            <button className="btn btn-classic-modern btn-gold">Book Tour Now</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Museum;
