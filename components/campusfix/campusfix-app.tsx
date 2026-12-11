'use client'

import { useMemo, useState } from 'react'
import { ArmchairIcon as Armchair, BellSimpleIcon as Bell, BookOpenTextIcon as BookOpen, BuildingsIcon as Building2, CheckIcon as Check, CaretDownIcon as ChevronDown, QuestionIcon as CircleHelp, ClipboardTextIcon as ClipboardList, CompassIcon as Compass, DropIcon as Droplets, GraduationCapIcon, HouseIcon as Home, SignOutIcon as LogOut, MegaphoneIcon as Megaphone, MonitorIcon as MonitorCog, PlusIcon as Plus, PresentationIcon as Presentation, MagnifyingGlassIcon as Search, ShieldCheckIcon as ShieldCheck, SlidersHorizontalIcon as SlidersHorizontal, SparkleIcon as Sparkles, StarIcon as Star, UserCircleIcon as UserRound, WrenchIcon as Wrench, WifiHighIcon as Wifi, XIcon as X, LightningIcon as Zap, type Icon as PhosphorIcon } from '@phosphor-icons/react'
import { categoryTones, initialPosts, issueCategories, roleProfiles, type CampusPost, type Role, type Status } from './data'
import { PostCard } from './post-card'

const roles: Role[] = ['Student', 'Teacher', 'University Staff', 'University Office']
const navItems = [
  { id: 'Home Feed', label: 'Home Feed', icon: Home },
  { id: 'Relevant Feed', label: 'Relevant Feed', icon: Compass },
  { id: 'Announcements', label: 'Announcements', icon: Megaphone },
  { id: 'My Posts', label: 'My Posts', icon: BookOpen },
  { id: 'Profile', label: 'Profile', icon: UserRound },
]

const sidebarCategoryIcons: Record<string, PhosphorIcon> = {
  'Electrical & Appliances': Zap,
  'Water & Plumbing': Droplets,
  'Furniture & Room Facilities': Armchair,
  'Internet & Connectivity': Wifi,
  'Cleanliness & Shared Areas': Sparkles,
  'Other Dormitory Issues': Wrench,
  'Classroom & Equipment': Presentation,
  'IT & Internet': MonitorCog,
  'Academic & Teaching Feedback': GraduationCapIcon,
  'Administration & Student Services': ClipboardList,
  'Campus Facilities & Cleanliness': Building2,
  'Other University Issues': ClipboardList,
}

export function CampusFixApp() {
  const [role, setRole] = useState<Role>('Student')
  const [moderatorEnabled, setModeratorEnabled] = useState(false)
  const [page, setPage] = useState('Home Feed')
  const [feedTab, setFeedTab] = useState<'Home' | 'Relevant'>('Home')
  const [posts, setPosts] = useState(initialPosts)
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [sort, setSort] = useState<'Latest' | 'Most Supported'>('Latest')
  const [modal, setModal] = useState<'create' | 'response' | 'report' | 'confirm' | 'signin' | null>(null)
  const [activePost, setActivePost] = useState<CampusPost | null>(null)
  const [toast, setToast] = useState('')
  const [mobileFilters, setMobileFilters] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showRoleMenu, setShowRoleMenu] = useState(false)
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [responseText, setResponseText] = useState('')
  const [showGuidelines, setShowGuidelines] = useState(false)

  const profile = roleProfiles[role]
  const userCanAnnounce = role !== 'Student'
  const isModerator = role === 'University Office' && moderatorEnabled

  const canRespond = (post: CampusPost) => post.kind === 'issue' && role === 'University Staff' && post.status !== 'Resolved'
  const relevantPost = (post: CampusPost) => {
    if (post.confidential) return post.author === profile.name || (post.anonymous && role === 'University Office')
    if (post.kind === 'announcement') return post.target === 'All campus' || post.target === 'All students' || post.target === `${role}s` || post.target === role || role === 'University Office'
    if (role === 'University Staff') return post.category.includes('Electrical') || post.category.includes('Facilities') || post.category.includes('IT') || post.category.includes('Water')
    if (role === 'University Office') return post.category.includes('Administration') || post.category.includes('Academic') || post.group === 'Dormitory'
    if (role === 'Teacher') return post.group === 'University' || post.category.includes('Academic')
    return post.kind === 'issue' || post.target === 'All students' || post.target === 'Students'
  }

  const filteredPosts = useMemo(() => {
    let result = posts.filter((post) => {
      const hidden = !!(post as CampusPost & { hidden?: boolean }).hidden
      const ownPrivatePost = page === 'My Posts' && (post.author === profile.name || (post.anonymous && role === 'Student'))
      const reviewerAccess = page === 'Moderation' && isModerator
      return !hidden && (!post.confidential || ownPrivatePost || reviewerAccess)
    })
    if (page === 'Moderation') result = result.filter((post) => !!post.moderation || post.confidential)
    if (page === 'Announcements') result = result.filter((post) => post.kind === 'announcement')
    if (page === 'My Posts') result = result.filter((post) => post.author === profile.name || (post.anonymous && role === 'Student'))
    if (page === 'Relevant Feed' || feedTab === 'Relevant' || page === 'Moderation') result = result.filter(relevantPost)
    if (categoryFilter !== 'All categories') result = result.filter((post) => post.category === categoryFilter)
    if (statusFilter !== 'All statuses') result = result.filter((post) => post.status === statusFilter)
    if (searchTerm.trim()) result = result.filter((post) => `${post.title} ${post.body} ${post.category}`.toLowerCase().includes(searchTerm.toLowerCase()))
    if (sort === 'Most Supported') result = [...result].sort((a, b) => b.stars - a.stars)
    return result
  }, [posts, page, profile.name, role, feedTab, categoryFilter, statusFilter, sort, searchTerm])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const starPost = (id: string) => setPosts((all) => all.map((post) => post.id === id ? { ...post, starred: !post.starred, stars: post.stars + (post.starred ? -1 : 1) } : post))
  const requestResolve = (post: CampusPost) => { setActivePost(post); setModal('confirm') }
  const confirmResolve = () => {
    if (!activePost) return
    setPosts((all) => all.map((post) => post.id === activePost.id ? { ...post, status: (post.status === 'Resolved' ? 'Open' : 'Resolved') as Status } : post))
    setModal(null); notify(activePost.status === 'Resolved' ? 'Issue reopened' : 'Issue marked resolved')
  }
  const openResponse = (post: CampusPost) => { setActivePost(post); setResponseText(''); setModal('response') }
  const submitResponse = () => {
    if (!activePost || responseText.trim().length < 8) return
    setPosts((all) => all.map((post) => post.id === activePost.id ? { ...post, status: 'In Progress', response: { author: roleProfiles[role].department, role, time: 'Just now', text: responseText.trim() } } : post))
    setModal(null); notify('Official response posted')
  }
  const submitReport = () => { if (!reportReason) return; setModal(null); setReportReason(''); notify('Thanks — your report was sent for review') }
  const handleModerate = (post: CampusPost, action: 'hide' | 'keep' | 'approve') => {
    if (action === 'hide') setPosts((all) => all.map((item) => item.id === post.id ? { ...item, moderation: undefined, ...({ hidden: true } as object) } : item))
    if (action === 'approve') setPosts((all) => all.map((item) => item.id === post.id ? { ...item, confidential: false, moderation: undefined } : item))
    if (action === 'keep') setPosts((all) => all.map((item) => item.id === post.id ? { ...item, moderation: undefined } : item))
    notify(action === 'hide' ? 'Post hidden from public feed' : action === 'approve' ? 'Feedback approved for public viewing' : 'Post kept in the feed')
  }
  const openComposer = () => { if (role === 'Student') setModal('create'); else setModal('create') }
  const handleCreate = (post: Omit<CampusPost, 'id' | 'time' | 'stars'>) => {
    const newPost: CampusPost = { ...post, id: `new-${Date.now()}`, time: 'Just now', stars: 0 }
    setPosts((all) => [newPost, ...all]); setModal(null); setPage('Home Feed'); setFeedTab('Home'); notify(post.kind === 'announcement' ? 'Announcement published' : 'Your issue was shared')
  }
  const changeRole = (next: Role) => { setRole(next); setShowRoleMenu(false); setPage('Home Feed'); setFeedTab('Home'); notify(`Previewing as ${next}`) }

  const statuses = ['All statuses', 'Open', 'In Progress', 'Resolved']
  const categories = ['All categories', ...Object.values(issueCategories).flat()]
  const mainTitle = page === 'Relevant Feed' ? 'Relevant to you' : page === 'My Posts' ? 'My posts' : page === 'Announcements' ? 'Announcements' : page === 'Moderation' ? 'Review queue' : page === 'Profile' ? 'Your profile' : 'Campus community'

  return (
    <div className="app-shell">
      <header className="mobile-header">
        <button className="mobile-brand" onClick={() => { setPage('Home Feed'); setFeedTab('Home') }} aria-label="CampusFix home"><span className="brand-mark">c<span>.</span></span><span>CampusFix</span></button>
        <div className="mobile-header-actions"><button className="icon-button" aria-label="Search" onClick={() => setSearchOpen((value) => !value)}><Search size={19} /></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify('You’re all caught up')}><Bell size={19} /><i /></button><button className="avatar avatar-rose avatar-small" aria-label="Account menu" onClick={() => setShowRoleMenu((value) => !value)}>{profile.initials}</button></div>
      </header>
      <div className="desktop-layout">
        <aside className="left-sidebar">
          <button className="brand-lockup" onClick={() => { setPage('Home Feed'); setFeedTab('Home') }} aria-label="CampusFix home"><span className="brand-mark">c<span>.</span></span><span className="brand-name">CampusFix</span></button>
          <div className="campus-name">KASEM BUNDIT UNIVERSITY</div>
          <nav className="primary-nav" aria-label="Main navigation">
            {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${page === id || (id === 'Home Feed' && page === 'Relevant Feed') ? 'active' : ''}`} onClick={() => { setPage(id); setFeedTab(id === 'Relevant Feed' ? 'Relevant' : 'Home') }}><Icon size={19} weight={page === id ? 'fill' : 'regular'} /><span>{label}</span>{id === 'Relevant Feed' && <span className="nav-new-dot" />}</button>)}
            {isModerator && <button className={`nav-item ${page === 'Moderation' ? 'active' : ''}`} onClick={() => setPage('Moderation')}><ShieldCheck size={19} /><span>Moderation</span><span className="nav-count">2</span></button>}
          </nav>
          <button className="create-post-button" onClick={openComposer}><Plus size={18} weight="bold" /><span>Create post</span></button>
          <div className="sidebar-spacer" />
          <div className="sidebar-note"><div className="note-kicker"><Sparkles size={13} /> A better campus starts here</div><p>Your voice helps make KBU a better place to learn and work.</p></div>
          <div className="account-switcher-wrap">
            {showRoleMenu && <div className="role-popover"><div className="popover-eyebrow">DEMO ROLE PREVIEW</div>{roles.map((item) => <button key={item} className={`role-option ${role === item ? 'selected' : ''}`} onClick={() => changeRole(item)}><span className={`avatar avatar-xs ${roleProfiles[item].tint}`}>{roleProfiles[item].initials}</span><span>{item}</span>{role === item && <Check size={15} />}</button>)}{role === 'University Office' && <button className={`role-option ${moderatorEnabled ? 'selected' : ''}`} onClick={() => { setModeratorEnabled((value) => !value); setPage('Home Feed'); setShowRoleMenu(false) }}><ShieldCheck size={16} /><span>Independent reviewer capability</span>{moderatorEnabled && <Check size={15} />}</button>}<div className="demo-caption">Local preview only · not authentication</div></div>}
            {showAccountMenu && <div className="role-popover account-popover"><button className="role-option" onClick={() => { setPage('Profile'); setShowAccountMenu(false) }}><UserRound size={16} />Profile settings</button><button className="role-option" onClick={() => { setShowAccountMenu(false); setModal('signin') }}><LogOut size={16} />Sign in / switch account</button><div className="demo-caption">Demo account — no real session</div></div>}
            <button className="current-user" onClick={() => setShowAccountMenu((value) => !value)}><span className={`avatar ${profile.tint}`}>{profile.initials}</span><span className="current-user-text"><strong>{profile.name}</strong><small>{role}</small></span><ChevronDown size={16} className="account-chevron" /></button>
          </div>
        </aside>

        <main className="feed-column">
          <div className="feed-heading-row"><div><div className="eyebrow">YOUR CAMPUS, CONNECTED</div><h1>{mainTitle}</h1>{(page === 'Relevant Feed') && <p className="heading-subtitle">Posts relevant to your role and responsibilities.</p>}</div><div className="heading-actions"><button className="icon-button desktop-search" aria-label="Search posts" onClick={() => setSearchOpen((value) => !value)}><Search size={18} /></button><button className="icon-button desktop-bell" aria-label="Notifications" onClick={() => notify('You’re all caught up')}><Bell size={18} /><i /></button></div></div>
          {searchOpen && <div className="search-bar"><Search size={17} /><input autoFocus placeholder="Search campus posts..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} aria-label="Search campus posts" /><button aria-label="Close search" onClick={() => { setSearchOpen(false); setSearchTerm('') }}><X size={16} /></button></div>}

          {page === 'Profile' ? <section className="profile-panel"><div className="profile-cover" style={{ backgroundImage: 'linear-gradient(90deg,rgba(38,32,31,.65),rgba(38,32,31,.14)),url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/KBU_building_from_romklao_street_pov_2-Gqq58Qfd5Ggyismi8wo5461XJ34zxE.png)' }} /><div className="profile-details"><span className={`avatar avatar-profile ${profile.tint}`}>{profile.initials}</span><div><h2>{profile.name}</h2><p>{role} · {profile.department}</p></div><button className="outline-button" onClick={() => setShowRoleMenu(true)}>Switch demo role</button></div><div className="profile-info"><span className="eyebrow">ABOUT THIS PREVIEW</span><p>This profile is a local demo identity. It does not represent a verified KBU account, and role access in this prototype is not real authorization.</p><button className="text-button" onClick={() => setModal('signin')}>Open sign-in preview <span>→</span></button></div></section> : <>
            {(page === 'Home Feed' || page === 'Relevant Feed') && <div className="feed-tabs" role="tablist" aria-label="Feed type"><button role="tab" aria-selected={feedTab === 'Home'} className={feedTab === 'Home' ? 'selected' : ''} onClick={() => { setFeedTab('Home'); setPage('Home Feed') }}>Home feed</button><button role="tab" aria-selected={feedTab === 'Relevant'} className={feedTab === 'Relevant' ? 'selected' : ''} onClick={() => { setFeedTab('Relevant'); setPage('Relevant Feed') }}>Relevant to you <span className="tab-indicator">NEW</span></button></div>}
            {page === 'My Posts' && <div className="feed-tabs my-post-tabs"><button className={statusFilter === 'All statuses' ? 'selected' : ''} onClick={() => setStatusFilter('All statuses')}>All</button>{(['Open', 'In Progress', 'Resolved'] as Status[]).map((status) => <button key={status} className={statusFilter === status ? 'selected' : ''} onClick={() => setStatusFilter(status)}>{status}</button>)}</div>}
            <section className="composer-card" aria-label="Create a post"><button className={`avatar ${profile.tint} composer-avatar`} onClick={() => setPage('Profile')} aria-label="View profile">{profile.initials}</button><button className="composer-prompt" onClick={openComposer}>What’s happening on campus, {profile.name.split(' ')[0]}?</button><button className="composer-issue" onClick={openComposer}><Wrench size={17} /><span>Report an issue</span></button><span className="composer-divider" /><button className="composer-announcement" onClick={() => userCanAnnounce ? openComposer() : notify('Announcements are for trusted demo roles')}><Megaphone size={17} /><span>Announcement</span></button></section>

            <div className="feed-tools"><div className="filter-row"><button className="mobile-filter-trigger" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={15} />Filters</button><label className="filter-select"><span className="sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select><ChevronDown size={14} /></label>{page !== 'My Posts' && <label className="filter-select status-select"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={14} /></label>}<button className="sort-button" onClick={() => setSort((value) => value === 'Latest' ? 'Most Supported' : 'Latest')} aria-label={`Sort by ${sort === 'Latest' ? 'most supported' : 'latest'}`}><span>{sort}</span><ChevronDown size={14} /></button></div><span className="feed-result-count">{filteredPosts.length} posts</span></div>

            <div className="post-list">{filteredPosts.length ? filteredPosts.map((post) => <PostCard key={post.id} post={post} currentUser={profile.name} onStar={starPost} onResolve={requestResolve} onResponse={openResponse} onReport={(item) => { setActivePost(item); setReportReason(''); setModal('report') }} onModerate={isModerator && (post.moderation || page === 'Moderation') ? (item, action) => handleModerate(item, action) : undefined} canRespond={canRespond} inMyPosts={page === 'My Posts'} />) : <div className="empty-state"><span className="empty-icon"><Search size={21} /></span><h2>Nothing here just yet</h2><p>Try a different filter, or be the first to share something with the campus.</p><button className="outline-button" onClick={() => { setCategoryFilter('All categories'); setStatusFilter('All statuses'); setSearchTerm('') }}>Clear filters</button></div>}</div>
            <div className="feed-end-note"><span className="brand-mark small-brand">c<span>.</span></span><span>You’re all caught up with your campus.</span></div>
          </>}
        </main>

        <aside className="right-sidebar">
          <section className="right-widget campus-widget"><div className="campus-photo" style={{ backgroundImage: 'linear-gradient(180deg,transparent 35%,rgba(24,30,31,.64)),url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/KBU_building_from_romklao_street_pov_1-oII1AEwrjjNWP4xzPhrZvhE4q3gFY9.jpg)' }} /><div className="campus-widget-content"><div className="campus-widget-brand"><img src="/kbu-logo.png" alt="Kasem Bundit University logo" /><div className="widget-eyebrow">KASEM BUNDIT UNIVERSITY</div></div><h2>Your campus.<br />Your community.</h2><button onClick={() => { setPage('Relevant Feed'); setFeedTab('Relevant') }}>Explore your community <span>→</span></button></div></section>
          <section className="right-widget"><div className="widget-heading"><h2>Most supported</h2><button aria-label="See all supported posts" onClick={() => setSort('Most Supported')}>See all</button></div>{posts.filter((post) => post.kind === 'issue' && post.status !== 'Resolved' && !post.confidential).sort((a, b) => b.stars - a.stars).slice(0, 3).map((post, index) => <button className="supported-item" key={post.id} onClick={() => { setCategoryFilter('All categories'); setStatusFilter('All statuses'); setPage('Home Feed'); setFeedTab('Home') }}><span className="supported-rank">0{index + 1}</span><span className="supported-copy"><strong>{post.title}</strong><small>{post.category}</small></span><span className="supported-count"><Star size={12} weight="fill" />{post.stars}</span></button>)}</section>
          <section className="right-widget category-widget"><div className="widget-heading"><h2>Explore categories</h2><button onClick={() => setShowAllCategories((value) => !value)}>{showAllCategories ? 'Less' : 'All'}</button></div><div className="category-chips">{(showAllCategories ? categories.slice(1) : ['Electrical & Appliances', 'IT & Internet', 'Water & Plumbing', 'Classroom & Equipment']).map((category) => { const CategoryIcon = sidebarCategoryIcons[category] ?? Building2; const tone = categoryTones[category] ?? 'category-orange'; return <button key={category} className="category-link" onClick={() => { setCategoryFilter(category); setPage('Home Feed') }}><span className={`category-icon ${tone}`}><CategoryIcon size={17} weight="duotone" /></span><span className="category-link-label">{category}</span><span className="category-arrow">→</span></button> })}</div></section>
          <section className="right-widget guidelines-widget"><div className="widget-heading"><h2><CircleHelp size={16} /> Community guidelines</h2><button aria-label="Read guidelines" onClick={() => setShowGuidelines((value) => !value)}><ChevronDown size={16} className={showGuidelines ? 'rotated' : ''} /></button></div><p>Keep it constructive. Share only what helps the right people make campus better.</p>{showGuidelines && <ul><li>Be kind and specific.</li><li>Never post personal or private details.</li><li>Use official channels for emergencies.</li></ul>}<button className="guidelines-link" onClick={() => setShowGuidelines((value) => !value)}>{showGuidelines ? 'Show less' : 'Read our guidelines'} <span>→</span></button></section>
          <div className="footer-links"><span>CampusFix prototype</span><span>·</span><button onClick={() => notify('This prototype is not an emergency service')}>Safety</button><span>·</span><button onClick={() => notify('Demo data only')}>About</button><span>·</span><span>© 2026 CampusFix</span></div>
        </aside>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{[{ label: 'Home', icon: Home, page: 'Home Feed' }, { label: 'Relevant', icon: Compass, page: 'Relevant Feed' }, { label: 'Create', icon: Plus, page: 'create' }, { label: 'My Posts', icon: BookOpen, page: 'My Posts' }, { label: 'Profile', icon: UserRound, page: 'Profile' }].map(({ label, icon: Icon, page: destination }) => <button key={label} className={page === destination ? 'active' : ''} onClick={() => destination === 'create' ? openComposer() : (setPage(destination), setFeedTab(destination === 'Relevant Feed' ? 'Relevant' : 'Home'))}><Icon size={20} weight={page === destination ? 'fill' : 'regular'} /><span>{label}</span></button>)}</nav>

      {mobileFilters && <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setMobileFilters(false)}><div className="filter-sheet"><div className="modal-header"><div><span className="eyebrow">REFINE YOUR FEED</span><h2>Filters</h2></div><button className="icon-button" onClick={() => setMobileFilters(false)} aria-label="Close filters"><X size={20} /></button></div><label className="form-field">Category<select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="form-field">Issue status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="primary-button full-width" onClick={() => setMobileFilters(false)}>Show {filteredPosts.length} posts</button></div></div>}

      {modal && <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
        {modal === 'create' && <CreatePostModal role={role} onClose={() => setModal(null)} onSubmit={handleCreate} />}
        {modal === 'response' && activePost && <div className="dialog response-dialog"><div className="modal-header"><div><span className="eyebrow">RESPONSIBLE TEAM UPDATE</span><h2>Add official response</h2></div><button className="icon-button" aria-label="Close" onClick={() => setModal(null)}><X size={20} /></button></div><div className="response-context"><strong>{activePost.title}</strong><span>{roleProfiles[role].department} · {role}</span></div><label className="form-field">Your update<textarea autoFocus value={responseText} onChange={(event) => setResponseText(event.target.value)} placeholder="Share what the responsible team is doing next…" maxLength={1000} rows={4} /></label><div className="character-count">{responseText.length}/1000 · Posting will set status to In Progress</div><div className="modal-actions"><button className="outline-button" onClick={() => setModal(null)}>Cancel</button><button className="primary-button" disabled={responseText.trim().length < 8} onClick={submitResponse}>Post response</button></div></div>}
        {modal === 'report' && <div className="dialog"><div className="modal-header"><div><span className="eyebrow">COMMUNITY CARE</span><h2>Report this post</h2></div><button className="icon-button" aria-label="Close" onClick={() => setModal(null)}><X size={20} /></button></div><p className="dialog-intro">Reports are private and sent to a human reviewer. A post isn’t hidden just because it receives reports.</p><div className="report-reasons">{['Unrelated to campus life', 'Spam or advertising', 'Harassment or personal attack', 'Suspected misleading information', 'Private information exposure', 'Incorrect category'].map((reason) => <label key={reason} className={`reason-option ${reportReason === reason ? 'selected' : ''}`}><input type="radio" name="report-reason" value={reason} checked={reportReason === reason} onChange={() => setReportReason(reason)} /><span>{reason}</span></label>)}</div><div className="modal-actions"><button className="outline-button" onClick={() => setModal(null)}>Cancel</button><button className="primary-button" disabled={!reportReason} onClick={submitReport}>Send report</button></div></div>}
        {modal === 'confirm' && activePost && <div className="dialog confirm-dialog"><span className={`confirm-icon ${activePost.status === 'Resolved' ? 'reopen-icon' : ''}`}>{activePost.status === 'Resolved' ? <Wrench size={20} /> : <Check size={20} />}</span><span className="eyebrow">ISSUE STATUS</span><h2>{activePost.status === 'Resolved' ? 'Reopen this issue?' : 'Mark this issue resolved?'}</h2><p>{activePost.status === 'Resolved' ? 'This issue will return to Open so the community can see it needs attention.' : 'Only you can confirm your issue is resolved. It will remain visible in the feed.'}</p><div className="modal-actions"><button className="outline-button" onClick={() => setModal(null)}>Not now</button><button className="primary-button" onClick={confirmResolve}>{activePost.status === 'Resolved' ? 'Reopen issue' : 'Yes, resolve'}</button></div></div>}
        {modal === 'signin' && <div className="dialog signin-dialog"><div className="modal-header"><div><span className="eyebrow">WELCOME TO CAMPUSFIX</span><h2>Sign in to join in</h2></div><button className="icon-button" aria-label="Close" onClick={() => setModal(null)}><X size={20} /></button></div><p className="dialog-intro">This interactive prototype uses demo identities only. No real account or password is created.</p><label className="form-field">Email<input type="email" placeholder="you@kbu.ac.th" /></label><label className="form-field">Password<input type="password" placeholder="Enter your password" /></label><button className="primary-button full-width" onClick={() => { setModal(null); notify('Demo sign-in is not connected') }}>Continue with demo</button><p className="signin-footnote">Privileged roles are provisioned in the real product. Choosing a role here does not verify access.</p></div>}
      </div>}
      {showRoleMenu && <div className="mobile-role-menu"><div className="popover-eyebrow">DEMO ROLE PREVIEW</div>{roles.map((item) => <button key={item} className={`role-option ${role === item ? 'selected' : ''}`} onClick={() => changeRole(item)}><span className={`avatar avatar-xs ${roleProfiles[item].tint}`}>{roleProfiles[item].initials}</span>{item}{role === item && <Check size={15} />}</button>)}<div className="demo-caption">Local preview only · not authentication</div></div>}
      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </div>
  )
}

function CreatePostModal({ role, onClose, onSubmit }: { role: Role; onClose: () => void; onSubmit: (post: Omit<CampusPost, 'id' | 'time' | 'stars'>) => void }) {
  const [kind, setKind] = useState<'issue' | 'announcement'>('issue')
  const [group, setGroup] = useState<'Dormitory' | 'University'>('Dormitory')
  const [category, setCategory] = useState(issueCategories.Dormitory[0])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [location, setLocation] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [confidential, setConfidential] = useState(false)
  const [audience, setAudience] = useState('All campus')
  const [image, setImage] = useState(false)
  const [error, setError] = useState('')
  const canAnnounce = role !== 'Student'
  const options = issueCategories[group]
  const needsLocation = category !== 'Academic & Teaching Feedback' && category !== 'Other University Issues' && category !== 'IT & Internet'

  const changeGroup = (next: 'Dormitory' | 'University') => { setGroup(next); setCategory(issueCategories[next][0]); setLocation('') }
  const submit = () => {
    if (title.trim().length < 3 || body.trim().length < 10) { setError('Add a title (at least 3 characters) and a description (at least 10 characters).'); return }
    if (kind === 'issue' && needsLocation && !location) { setError('Choose a campus location to help route this issue.'); return }
    if (kind === 'announcement' && !canAnnounce) { setError('Only trusted demo roles can publish announcements.'); return }
    const profile = roleProfiles[role]
    onSubmit({ kind, author: kind === 'issue' && anonymous ? `Anonymous ${role}` : profile.name, role, anonymous: kind === 'issue' && anonymous, category: kind === 'issue' ? category : role === 'Teacher' ? 'Academic' : role === 'University Staff' ? 'Campus services' : 'Student services', group: kind === 'issue' ? group : 'Campus', title: title.trim(), body: body.trim(), location: kind === 'issue' ? (category === 'Academic & Teaching Feedback' ? 'Academic feedback' : location) : undefined, status: kind === 'issue' ? 'Open' : undefined, target: kind === 'announcement' ? audience : undefined, confidential: kind === 'issue' && (confidential || category === 'Academic & Teaching Feedback'), moderation: kind === 'issue' && (confidential || category === 'Academic & Teaching Feedback') ? 'Pending review' : undefined, image: image && kind === 'issue' ? 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/KBU_building_from_romklao_street_pov_1-oII1AEwrjjNWP4xzPhrZvhE4q3gFY9.jpg' : undefined })
  }

  return <div className="dialog composer-dialog"><div className="modal-header"><div><span className="eyebrow">SHARE WITH YOUR CAMPUS</span><h2>Create a post</h2></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={20} /></button></div><div className="post-type-toggle"><button className={kind === 'issue' ? 'selected' : ''} onClick={() => setKind('issue')}><Wrench size={16} />Report an issue</button><button className={kind === 'announcement' ? 'selected' : ''} disabled={!canAnnounce} title={!canAnnounce ? 'Trusted demo role required' : ''} onClick={() => setKind('announcement')}><Megaphone size={16} />Announcement {!canAnnounce && <span className="lock-note">Trusted roles</span>}</button></div>
    <div className="composer-form-scroll">{kind === 'issue' ? <>
      <div className="form-grid"><label className="form-field">Area<select value={group} onChange={(event) => changeGroup(event.target.value as 'Dormitory' | 'University')}><option>Dormitory</option><option>University</option></select></label><label className="form-field">Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{options.map((item) => <option key={item}>{item}</option>)}</select></label></div>
      {needsLocation && <label className="form-field">Location<select value={location} onChange={(event) => setLocation(event.target.value)}><option value="">Choose a campus location</option>{(group === 'Dormitory' ? ['Building A', 'Building B', 'Building C', 'Building D', 'Building E', 'Shared area'] : ['Academic Building · Room 204', 'West lecture hall', 'Library', 'Student services building', 'Campus common area']).map((item) => <option key={item}>{group === 'Dormitory' ? `Dormitory · ${item}` : item}</option>)}</select><small>Don’t include private room numbers or personal details.</small></label>}
      {category === 'Academic & Teaching Feedback' && <div className="privacy-callout"><ShieldCheck size={17} /><span><strong>Private academic feedback</strong> · This is sent to an independent reviewer and won’t appear in public feeds.</span></div>}
      <label className="form-field">Title<input value={title} maxLength={100} onChange={(event) => setTitle(event.target.value)} placeholder="Summarize the issue clearly" /></label>
      <label className="form-field">Description<textarea value={body} maxLength={1500} onChange={(event) => setBody(event.target.value)} placeholder="What happened? Include useful details, but no personal or private information." rows={4} /><small className="char-limit">{body.length}/1500</small></label>
      {category !== 'Academic & Teaching Feedback' && <label className="toggle-row"><span className="toggle-copy"><strong>Post anonymously</strong><small>Your role stays visible; your name and profile are hidden from the community. Authorized operators may still access account identity.</small></span><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} /></label>}
      <label className="toggle-row"><span className="toggle-copy"><strong>Keep this report confidential</strong><small>Only you and an authorized independent reviewer can see it.</small></span><input type="checkbox" checked={confidential} onChange={(event) => setConfidential(event.target.checked)} /></label>
      <button className={`attachment-control ${image ? 'attached' : ''}`} onClick={() => setImage((value) => !value)}><Plus size={16} />{image ? 'Remove sample campus image' : 'Add a sample campus image'}<span>Optional · demo only</span></button>
    </> : <>
      <div className="privacy-callout announcement-callout"><Megaphone size={17} /><span>Announcements are public campus information. Don’t include private or sensitive details.</span></div>
      <label className="form-field">Audience<select value={audience} onChange={(event) => setAudience(event.target.value)}>{['All campus', 'All students', 'Teachers', 'University Staff'].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="form-field">Title<input value={title} maxLength={100} onChange={(event) => setTitle(event.target.value)} placeholder="What should the campus know?" /></label>
      <label className="form-field">Details<textarea value={body} maxLength={1500} onChange={(event) => setBody(event.target.value)} placeholder="Share the information clearly and include any useful details." rows={5} /><small className="char-limit">{body.length}/1500</small></label>
      <div className="publisher-preview"><span className={`avatar avatar-xs ${roleProfiles[role].tint}`}>{roleProfiles[role].initials}</span><span>Publishing as <strong>{roleProfiles[role].name}</strong> · {role}</span></div>
    </>}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="modal-actions composer-actions"><button className="outline-button" onClick={onClose}>Cancel</button><button className="primary-button" onClick={submit}>{kind === 'issue' ? 'Share issue' : 'Publish announcement'}<span>→</span></button></div>
    <div className="prototype-disclaimer">CampusFix prototype · post data is held only in this browser session</div>
  </div>
}
