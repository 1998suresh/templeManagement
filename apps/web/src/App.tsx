import { useMemo, useState } from 'react';
import { MediaUpload } from './components/MediaUpload';

type Role = 'admin' | 'member';
type NavItem = { label: string; icon: string };

const adminNav: NavItem[] = [
  { label: 'Dashboard', icon: '⌂' },
  { label: 'User Management', icon: '♙' },
  { label: 'Family Management', icon: '♧' },
  { label: 'Temple Events', icon: '▦' },
  { label: 'Posts & Announcements', icon: '⚑' },
  { label: 'Donation Campaigns', icon: '♡' },
  { label: 'Finance Reports', icon: '▥' },
  { label: 'Audit Logs', icon: '◈' },
];
const memberNav: NavItem[] = [
  { label: 'Dashboard', icon: '⌂' },
  { label: 'My Profile', icon: '♙' },
  { label: 'My Family', icon: '♧' },
  { label: 'Temple Events', icon: '▦' },
  { label: 'Posts & Announcements', icon: '⚑' },
  { label: 'Donations', icon: '♡' },
  { label: 'Payment History', icon: '▣' },
];

const events = [
  { title: 'Sri Rama Navami Celebrations', date: 'Apr 27, 2025 · 9:00 AM', place: 'Main Temple', image: '🪔', tag: '5 days left' },
  { title: 'Chariot Festival (Ratha Yatra)', date: 'May 10, 2025 · 5:00 PM', place: 'Temple Premises', image: '🛕', tag: '18 days left' },
  { title: 'Deepa Alankara Seva', date: 'May 18, 2025 · 6:00 PM', place: 'Main Temple', image: '🪷', tag: '26 days left' },
];
const activity = [
  ['Apr 24, 2025 · 10:45 AM', '●', 'New User Registered', 'Anita Rao', 'anita.rao@email.com'],
  ['Apr 24, 2025 · 09:32 AM', '♥', 'Donation Received', 'Suresh Kumar', '₹5,001 via UPI'],
  ['Apr 23, 2025 · 08:15 PM', '▦', 'Event Registration', 'Meena Iyer', 'Sri Rama Navami Seva'],
  ['Apr 23, 2025 · 07:50 PM', '♧', 'Family Updated', 'Krishnan Nair', 'Added 2 members'],
  ['Apr 23, 2025 · 06:20 PM', '▤', 'New Post Published', 'Admin', 'Temple Renovation Update'],
];

export default function App() {
  const [role, setRole] = useState<Role>('admin');
  const [active, setActive] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [period, setPeriod] = useState('Last 6 Months');
  const [toast, setToast] = useState('');
  const isAdmin = role === 'admin';
  const nav = isAdmin ? adminNav : memberNav;
  const visibleActivity = useMemo(() => activity.filter((row) => row.join(' ').toLowerCase().includes(search.toLowerCase())), [search]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  return (
    <div className="temple-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap');
        .temple-app{--maroon:#741426;--maroon2:#8b1d31;--gold:#e9ad24;--gold2:#f8d77d;--cream:#fff8ec;--ink:#2d2522;--muted:#81746d;min-height:100vh;display:flex;background:#fbf5eb;color:var(--ink);font-family:'DM Sans',sans-serif;font-size:14px}
        .temple-app *{box-sizing:border-box}.temple-app button,.temple-app input,.temple-app select{font:inherit}.temple-sidebar{width:244px;flex:0 0 244px;background:linear-gradient(180deg,#681020,#81182a 70%,#5f0e1c);color:white;min-height:100vh;padding:22px 14px 18px;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow:auto}.temple-brand{text-align:center;padding:2px 8px 25px;border-bottom:1px solid #ffffff24}.temple-emblem{font-size:45px;color:#f5c24f;line-height:1.1;text-shadow:0 2px 8px #2a0008}.temple-brand h1{font:700 20px/1.15 'Playfair Display',serif;margin:7px 0 5px;color:#fff4d9}.temple-brand p{font-size:11px;color:#f4cc70;margin:0;letter-spacing:.04em}.temple-nav{display:grid;gap:5px;margin-top:18px}.temple-nav button{border:0;background:transparent;color:#fff7ec;text-align:left;padding:12px 13px;border-radius:10px;display:flex;align-items:center;gap:13px;font-weight:600;cursor:pointer;transition:.18s}.temple-nav button:hover{background:#ffffff18}.temple-nav button.active{background:linear-gradient(100deg,#f4bd42,#ffdc82);color:#4d1b12;box-shadow:0 4px 12px #31000c35}.nav-icon{width:23px;text-align:center;font-size:20px}.temple-sidebar-foot{margin-top:auto;text-align:center;color:#f5d27e;font:italic 14px 'Playfair Display',serif;padding:30px 8px 10px}.temple-sidebar-foot .temple-lineart{font-size:52px;display:block;opacity:.72;margin-bottom:8px}.temple-main{min-width:0;flex:1}.temple-topbar{height:76px;background:#fffdf9eF;border-bottom:1px solid #eadfce;display:flex;align-items:center;gap:18px;padding:0 34px;position:sticky;top:0;z-index:5}.temple-search{width:min(500px,55%);position:relative}.temple-search input{width:100%;height:44px;border:1px solid #e5d8c8;background:#fffaf3;border-radius:30px;padding:0 18px 0 44px;outline:none;color:#392c27}.temple-search input:focus{border-color:#c28a35;box-shadow:0 0 0 3px #e9ad2425}.search-glass{position:absolute;left:16px;top:10px;font-size:18px;color:#806b5e}.topbar-spacer{flex:1}.top-action{border:0;background:transparent;color:#5c2524;font-size:23px;cursor:pointer;position:relative;padding:8px}.notification-count{position:absolute;right:0;top:0;background:#b91f2c;color:white;border-radius:50%;font-size:10px;min-width:17px;height:17px;display:grid;place-items:center}.profile-menu{display:flex;align-items:center;gap:11px;border:0;background:transparent;cursor:pointer;text-align:left;color:#302521}.avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#e8c08b,#7e3c27);color:white;font-weight:800;border:2px solid #f2dfc1}.profile-menu strong{display:block;font-size:13px}.profile-menu small{display:block;color:#81746d;font-size:11px;margin-top:2px}.notification-pop{position:absolute;right:105px;top:65px;width:280px;padding:15px;background:white;border:1px solid #eadbc7;border-radius:14px;box-shadow:0 16px 40px #35120f20;z-index:10}.notification-pop strong{color:var(--maroon)}.notification-pop p{font-size:12px;color:#71635a;margin:10px 0 0;line-height:1.5}.temple-content{padding:0 26px 28px;max-width:1800px;margin:auto}.temple-hero{min-height:174px;margin:0 -26px 18px;padding:28px 34px;display:flex;align-items:center;position:relative;overflow:hidden;background:linear-gradient(90deg,#fff6e5 0%,#fff5e4dd 42%,#f4d8a8a8 100%),none center 48%/cover;border-bottom:1px solid #edd6ad}.temple-hero:after{content:'🛕';position:absolute;right:8%;bottom:-18px;font-size:140px;opacity:.16;filter:sepia(1)}.hero-copy{position:relative;z-index:1}.hero-kicker{color:#a77b35;font-size:10px;font-weight:800;letter-spacing:.18em;margin:0 0 7px}.hero-copy h2{font:700 clamp(25px,3vw,36px) 'Playfair Display',serif;color:#741426;margin:0 0 8px}.hero-copy p{font:italic 15px 'Playfair Display',serif;color:#704235;margin:0}.hero-om{color:#bd8425;font-size:23px;margin-top:12px;letter-spacing:.25em}.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:18px}.metric-card{background:#fffdfa;border:1px solid #f0e2d0;border-radius:13px;padding:17px;display:flex;align-items:center;gap:13px;box-shadow:0 5px 16px #4c2b1009;min-width:0}.metric-icon{width:52px;height:52px;flex:0 0 52px;border-radius:50%;display:grid;place-items:center;background:#7b1729;color:#fff;font-size:24px}.metric-icon.gold{background:#e7a719}.metric-card small{display:block;color:#776a62;font-size:11px;font-weight:600}.metric-card strong{display:block;font:700 24px 'Playfair Display',serif;color:#2b211e;margin:2px 0}.metric-card em{font-style:normal;font-size:10px;color:#25834d}.dashboard-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,1fr);gap:16px;align-items:start}.panel-card{background:#fffdfa;border:1px solid #eee0ce;border-radius:14px;overflow:hidden;box-shadow:0 5px 18px #4c2b1008;margin-bottom:16px;min-width:0}.panel-heading{height:43px;padding:0 15px;background:linear-gradient(90deg,#711326,#8d2032);color:white;display:flex;align-items:center;justify-content:space-between;font-weight:700}.panel-heading span{display:flex;align-items:center;gap:9px}.panel-heading button{border:0;background:transparent;color:#ffe5a8;font-size:11px;font-weight:700;cursor:pointer}.panel-body{padding:13px 15px}.activity-table{width:100%;border-collapse:collapse;font-size:12px}.activity-table th{text-align:left;background:#f7ecde;color:#59483e;font-weight:700;padding:10px 9px;white-space:nowrap}.activity-table td{padding:11px 9px;border-bottom:1px solid #f0e8de;white-space:nowrap}.activity-table tr:last-child td{border-bottom:0}.activity-type{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#e7f1ff;color:#3680be;margin-right:7px}.events-list{display:grid;gap:11px}.event-row{display:flex;gap:11px;align-items:center;padding-bottom:10px;border-bottom:1px solid #f0e7dd}.event-row:last-child{border:0;padding-bottom:0}.event-thumb{width:66px;height:60px;border-radius:9px;background:linear-gradient(135deg,#f4d8a1,#a64b25);display:grid;place-items:center;font-size:30px;flex:0 0 66px}.event-info{min-width:0;flex:1}.event-info strong{font-size:12px;display:block;line-height:1.35}.event-info small{display:block;color:#75685f;font-size:10px;margin-top:5px}.event-tag{font-size:9px;color:#8a5712;background:#fff0c7;border-radius:20px;padding:6px 8px;white-space:nowrap}.lower-grid{display:grid;grid-template-columns:minmax(240px,.8fr) minmax(0,1.6fr);gap:16px}.donut-wrap{display:flex;align-items:center;gap:18px;padding:15px}.donut{width:132px;height:132px;border-radius:50%;background:conic-gradient(#81192d 0 71%,#e7a719 71% 100%);display:grid;place-items:center;flex:0 0 132px}.donut:before{content:'₹4.75L\\A Total donations';white-space:pre;text-align:center;display:grid;place-items:center;width:83px;height:83px;border-radius:50%;background:#fffdfa;font-weight:800;font-size:13px;color:#35251f}.legend{font-size:11px;line-height:1.9}.legend b{display:block}.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#81192d;margin-right:6px}.legend i.gold-dot{background:#e7a719}.bar-chart{height:166px;display:flex;align-items:end;justify-content:space-around;gap:10px;padding:18px 12px 4px;border-bottom:1px solid #e6d9ca;background:repeating-linear-gradient(to top,transparent 0,transparent 35px,#f1e8dd 36px)}.bar-item{height:100%;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:5px;flex:1}.bar{width:min(42px,75%);background:linear-gradient(180deg,#a72b40,#761426);border-radius:5px 5px 0 0;min-height:15px}.bar-item small{font-size:10px;color:#6e6057}.bar-item b{font-size:10px}.member-welcome{display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center}.family-strip{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.family-person{background:#fff5df;border:1px solid #f0dfbf;border-radius:10px;padding:10px 12px;min-width:105px;text-align:center}.family-person .avatar{margin:0 auto 6px}.family-person strong{display:block;font-size:11px}.family-person small{font-size:10px;color:#827269}.quick-actions{display:grid;gap:8px}.quick-actions button{border:1px solid #f0d7a9;background:#fff4df;color:#67202a;border-radius:9px;padding:10px;text-align:left;font-weight:700;cursor:pointer}.quick-actions button:hover{background:#ffe9bb}.member-lower{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:14px}.announcement{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #f0e7dd}.announcement:last-child{border:0}.announcement-thumb{width:42px;height:42px;flex:0 0 42px;border-radius:8px;background:#f6e2bd;display:grid;place-items:center;font-size:21px}.announcement strong{font-size:11px;display:block}.announcement small{font-size:10px;color:#80736a}.action-btn{border:0;background:#82182a;color:white;border-radius:8px;padding:8px 11px;font-size:11px;font-weight:700;cursor:pointer}.gold-btn{background:#f4bd43;color:#4b2011}.role-switch{display:flex;align-items:center;gap:6px;margin-left:8px;border:1px solid #ead8bf;border-radius:22px;padding:3px;background:#fff8ed}.role-switch button{border:0;border-radius:18px;padding:7px 11px;background:transparent;color:#75594b;font-size:10px;font-weight:700;cursor:pointer}.role-switch button.selected{background:#741426;color:white}.section-placeholder{padding:34px;text-align:center;color:#7b6d63}.section-placeholder strong{display:block;color:#741426;font:700 23px 'Playfair Display',serif;margin-bottom:8px}.toast{position:fixed;right:22px;bottom:22px;background:#2c6845;color:white;padding:12px 18px;border-radius:10px;box-shadow:0 8px 25px #0002;z-index:20;font-size:12px}.mobile-nav{display:none}
        @media(max-width:1100px){.temple-sidebar{width:210px;flex-basis:210px}.temple-content{padding:0 18px 24px}.temple-hero{margin:0 -18px 16px}.metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.member-lower{grid-template-columns:1fr 1fr}.member-lower .panel-card:last-child{grid-column:1/-1}}
        @media(max-width:760px){.temple-app{display:block;padding-bottom:67px}.temple-sidebar{display:none}.temple-topbar{height:62px;padding:0 13px;gap:8px}.temple-search{width:auto;flex:1}.temple-search input{height:38px;font-size:12px}.profile-menu .profile-label{display:none}.profile-menu .avatar{width:34px;height:34px}.temple-content{padding:0 12px 20px}.temple-hero{margin:0 -12px 13px;min-height:154px;padding:22px 17px}.temple-hero:after{right:-10px;font-size:95px}.hero-copy h2{font-size:25px;max-width:75%}.hero-copy p{font-size:12px;max-width:75%}.metric-grid{gap:8px;margin-bottom:12px}.metric-card{padding:11px;gap:9px;border-radius:11px}.metric-icon{width:39px;height:39px;flex-basis:39px;font-size:19px}.metric-card strong{font-size:18px}.metric-card small{font-size:9px}.metric-card em{font-size:9px}.dashboard-grid{grid-template-columns:1fr;gap:0}.lower-grid{grid-template-columns:1fr}.member-lower{grid-template-columns:1fr}.member-lower .panel-card:last-child{grid-column:auto}.member-welcome{grid-template-columns:1fr}.family-strip{gap:7px}.family-person{min-width:calc(33.33% - 6px);padding:8px 5px}.activity-table{font-size:10px}.activity-table th,.activity-table td{padding:8px 5px}.activity-table td:nth-child(1),.activity-table th:nth-child(1){display:none}.panel-body{padding:10px}.panel-heading{height:40px;font-size:12px}.event-thumb{width:54px;height:52px;flex-basis:54px}.event-tag{display:none}.mobile-nav{display:flex;position:fixed;bottom:0;left:0;right:0;height:64px;background:#fffdfa;border-top:1px solid #eadbc8;z-index:8;justify-content:space-around;align-items:center;padding-bottom:env(safe-area-inset-bottom)}.mobile-nav button{border:0;background:transparent;color:#76645a;display:grid;justify-items:center;gap:3px;font-size:9px;cursor:pointer}.mobile-nav button span{font-size:19px}.mobile-nav button.active{color:#81192d;font-weight:800}.role-switch{margin-left:0}.role-switch button{padding:6px 8px}.topbar-spacer{flex:0}.notification-pop{right:8px;top:56px}.donut-wrap{justify-content:center}.bar-chart{height:145px}}
      `}</style>

      <aside className="temple-sidebar">
        <div className="temple-brand"><div className="temple-emblem">♜</div><h1>Sri Venkateswara<br/>Temple</h1><p>Community Management</p></div>
        <nav className="temple-nav" aria-label="Main navigation">
          {nav.map((item) => <button key={item.label} className={active === item.label ? 'active' : ''} onClick={() => setActive(item.label)}><span className="nav-icon">{item.icon}</span>{item.label}</button>)}
        </nav>
        <div className="temple-sidebar-foot"><span className="temple-lineart">♜</span>Serve · Unite · Grow</div>
      </aside>

      <main className="temple-main">
        <header className="temple-topbar">
          <div className="temple-search"><span className="search-glass">⌕</span><input aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users, events, donations..." /></div>
          <div className="topbar-spacer" />
          <div className="role-switch" aria-label="Preview dashboard role"><button className={isAdmin ? 'selected' : ''} onClick={() => { setRole('admin'); setActive('Dashboard'); }}>Admin</button><button className={!isAdmin ? 'selected' : ''} onClick={() => { setRole('member'); setActive('Dashboard'); }}>Member</button></div>
          <button className="top-action" aria-label="Notifications" onClick={() => setShowNotifications(!showNotifications)}>♧<span className="notification-count">3</span></button>
          <button className="profile-menu" onClick={() => notify('Profile menu will be connected to your account API.')}><span className="avatar">{isAdmin ? 'RS' : 'RK'}</span><span className="profile-label"><strong>{isAdmin ? 'Ramesh Sharma' : 'Ramesh Kumar'}</strong><small>{isAdmin ? 'Super Admin' : 'Temple Member'}</small></span><span>⌄</span></button>
          {showNotifications && <div className="notification-pop"><strong>Notifications</strong><p>New family registration awaiting review.</p><p>Donation received: ₹5,001.</p><p>Temple event registration is now open.</p></div>}
        </header>

        <div className="temple-content">
          <section className="temple-hero">
            <div className="hero-copy"><p className="hero-kicker">SRI VENKATESWARA TEMPLE · COMMUNITY PORTAL</p><h2>{isAdmin ? 'Welcome back, Ramesh Sharma!' : 'Welcome, Ramesh Kumar!'}</h2><p>{isAdmin ? 'Manage your temple community with ease.' : 'May Lord Venkateswara bless you and your family.'}</p><div className="hero-om">— ◇ ॐ ◇ —</div></div>
          </section>

          {active === 'Dashboard' ? <>
            {isAdmin ? <>
              <section className="metric-grid">
                <Metric icon="♧" label="Total Users" value="2,540" note="↑ 12% from last month" />
                <Metric icon="⌂" label="Total Families" value="892" note="↑ 8% from last month" gold />
                <Metric icon="▦" label="Upcoming Events" value="5" note="↑ 1 new event" />
                <Metric icon="♡" label="Total Donations" value="₹4,75,320" note="↑ 18% from last month" gold />
              </section>
              <section className="dashboard-grid">
                <div className="panel-card"><PanelHeading icon="ϟ" title="Recent Activity" action="View all" onAction={() => setActive('Audit Logs')} /><div style={{overflowX:'auto'}}><table className="activity-table"><thead><tr><th>Date & Time</th><th>Activity</th><th>User</th><th>Details</th></tr></thead><tbody>{visibleActivity.map((row) => <tr key={row[0]}><td>{row[0]}</td><td><span className="activity-type">{row[1]}</span>{row[2]}</td><td>{row[3]}</td><td>{row[4]}</td></tr>)}</tbody></table></div></div>
                <div className="panel-card"><PanelHeading icon="▦" title="Upcoming Temple Events" action="View all" onAction={() => setActive('Temple Events')} /><div className="panel-body events-list">{events.map((event) => <EventRow key={event.title} event={event} onRegister={() => notify(`Opening registration for ${event.title}`)} />)}</div></div>
              </section>
              <section className="lower-grid">
                <div className="panel-card"><PanelHeading icon="▥" title="Donation Analytics" action="Last 6 Months" onAction={() => setPeriod(period === 'Last 6 Months' ? 'This Year' : 'Last 6 Months')} /><div className="donut-wrap"><div className="donut"/><div className="legend"><b><i/>Online Payments</b>₹3,40,320 (71%)<br/><b><i className="gold-dot"/>Other Donations</b>₹1,35,000 (29%)</div></div></div>
                <div className="panel-card"><PanelHeading icon="⌁" title="Monthly Donations Trend" action={period} onAction={() => setPeriod(period === 'Last 6 Months' ? 'This Year' : 'Last 6 Months')} /><div className="panel-body"><div className="bar-chart">{[['Nov','1.8L',35],['Dec','2.1L',43],['Jan','2.5L',52],['Feb','2.7L',58],['Mar','3.2L',70],['Apr','4.75L',94]].map(([month,value,height]) => <div className="bar-item" key={String(month)}><b>₹{value}</b><div className="bar" style={{height:`${height}%`}}/><small>{month} 2025</small></div>)}</div></div></div>
              </section>
            </> : <>
              <section className="metric-grid">
                <Metric icon="♧" label="My Family" value="5 Members" note="View family details" />
                <Metric icon="▦" label="Upcoming Events" value="3 Events" note="Explore temple events" gold />
                <Metric icon="♡" label="Total Donations" value="₹5,100" note="View donation history" />
                <Metric icon="♧" label="Announcements" value="4 New" note="Stay up to date" gold />
              </section>
              <section className="dashboard-grid">
                <div className="panel-card"><PanelHeading icon="♧" title="My Family" action="Manage family" onAction={() => setActive('My Family')} /><div className="panel-body"><div className="family-strip"><div className="family-person"><div className="avatar">RK</div><strong>Ramesh Kumar</strong><small>Family Head</small></div>{[['SM','Somwya','Family Head'],['A','Ananya','Daughter'],['AJ','Arjun','Son'],['+1','More','Member']].map(([initial,name,relation]) => <div className="family-person" key={name}><div className="avatar">{initial}</div><strong>{name}</strong><small>{relation}</small></div>)}</div></div></div>
                <div className="panel-card"><PanelHeading icon="✦" title="Quick Actions"/><div className="panel-body quick-actions"><button onClick={() => setActive('Temple Events')}>▦ &nbsp; Register for Event</button><button onClick={() => setActive('Donations')}>♡ &nbsp; Make a Donation</button><button onClick={() => setActive('Posts & Announcements')}>⚑ &nbsp; View Posts</button><button onClick={() => setActive('My Profile')}>♙ &nbsp; Update Profile</button></div></div>
              </section>
              <section className="member-lower">
                <div className="panel-card"><PanelHeading icon="▦" title="Upcoming Temple Events" action="View all" onAction={() => setActive('Temple Events')}/><div className="panel-body events-list">{events.slice(0,2).map((event) => <EventRow key={event.title} event={event} onRegister={() => notify(`Registration selected: ${event.title}`)}/>)}</div></div>
                <div className="panel-card"><PanelHeading icon="⚑" title="Recent Announcements" action="View all" onAction={() => setActive('Posts & Announcements')}/><div className="panel-body">{[['🛕','Annual Brahmotsavam Schedule','Apr 05, 2025'],['🌼','Temple Timings Update','Apr 01, 2025'],['🙏','Volunteers Needed','Mar 28, 2025']].map(([icon,title,date]) => <div className="announcement" key={title}><div className="announcement-thumb">{icon}</div><div><strong>{title}</strong><small>{date}</small></div></div>)}</div></div>
                <div className="panel-card"><PanelHeading icon="♡" title="Donation Summary"/><div className="panel-body" style={{textAlign:'center',padding:'24px 12px'}}><div style={{font:'700 31px Playfair Display',color:'#81192d'}}>₹5,100</div><small style={{color:'#82746b'}}>Total donations this year</small><p style={{margin:'15px 0 0'}}><button className="action-btn gold-btn" onClick={() => setActive('Donations')}>♡ &nbsp; Donate now</button></p></div></div>
              </section>
            </>}
          </> : <section className="panel-card"><PanelHeading icon="✦" title={active}/><div className="section-placeholder"><strong>{active}</strong><p>This section is ready for integration with the corresponding NestJS API and permission rules.</p>{active === 'My Profile' && <MediaUpload/>}<button className="action-btn" onClick={() => setActive('Dashboard')}>Back to dashboard</button></div></section>}
          <footer style={{textAlign:'center',color:'#a08e7c',fontSize:11,padding:'12px'}}>Sri Venkateswara Temple · Serve · Unite · Grow</footer>
        </div>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">{(isAdmin ? adminNav.slice(0,4) : memberNav.slice(0,4)).map((item) => <button key={item.label} className={active === item.label ? 'active' : ''} onClick={() => setActive(item.label)}><span>{item.icon}</span>{item.label === 'Dashboard' ? 'Home' : item.label.replace('Temple ','')}</button>)}</nav>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Metric({ icon, label, value, note, gold = false }: { icon: string; label: string; value: string; note: string; gold?: boolean }) {
  return <article className="metric-card"><div className={`metric-icon${gold ? ' gold' : ''}`}>{icon}</div><div><small>{label}</small><strong>{value}</strong><em>{note}</em></div></article>;
}
function PanelHeading({ icon, title, action, onAction }: { icon: string; title: string; action?: string; onAction?: () => void }) {
  return <div className="panel-heading"><span><b>{icon}</b>{title}</span>{action && <button onClick={onAction}>{action} →</button>}</div>;
}
function EventRow({ event, onRegister }: { event: { title: string; date: string; place: string; image: string; tag: string }; onRegister: () => void }) {
  return <div className="event-row"><div className="event-thumb">{event.image}</div><div className="event-info"><strong>{event.title}</strong><small>▦ &nbsp;{event.date}</small><small>⌖ &nbsp;{event.place}</small><button className="action-btn" style={{marginTop:7}} onClick={onRegister}>Register</button></div><span className="event-tag">{event.tag}</span></div>;
}
