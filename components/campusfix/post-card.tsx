'use client'

import { useState } from 'react'
import { BookmarkSimpleIcon as Bookmark, BuildingsIcon as Building2, CheckIcon as Check, CheckCircleIcon as CheckCircle, WarningCircleIcon as CircleAlert, ClockIcon as Clock3, FlagIcon as Flag, MapPinIcon as MapPin, ChatTextIcon as MessageSquareText, DotsThreeIcon as MoreHorizontal, StarIcon as Star, WrenchIcon as Wrench } from '@phosphor-icons/react'
import type { CampusPost, Status } from './data'
import { categoryIcons, categoryTones } from './data'

type Props = {
  post: CampusPost
  currentUser: string
  onStar: (id: string) => void
  onResolve: (post: CampusPost) => void
  onResponse: (post: CampusPost) => void
  onReport: (post: CampusPost) => void
  onModerate?: (post: CampusPost, action: 'hide' | 'keep' | 'approve') => void
  canRespond: (post: CampusPost) => boolean
  inMyPosts?: boolean
}

const statusClass: Record<Status, string> = { Open: 'status-open', 'In Progress': 'status-progress', Resolved: 'status-resolved' }
const statusIcon = { Open: CircleAlert, 'In Progress': Clock3, Resolved: CheckCircle }

export function PostCard({ post, currentUser, onStar, onResolve, onResponse, onReport, onModerate, canRespond, inMyPosts }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const own = post.author === currentUser || (post.anonymous && currentUser === 'Mina S.')
  const StatusIcon = post.status ? statusIcon[post.status] : CircleAlert
  const CategoryIcon = categoryIcons[post.category]

  return (
    <article className={`post-card ${post.kind === 'announcement' ? 'announcement-card' : ''}`}>
      <div className="post-topline">
        <div className={`avatar ${post.anonymous ? 'avatar-anonymous' : post.role === 'Teacher' ? 'avatar-blue' : post.role === 'University Staff' ? 'avatar-green' : post.role === 'University Office' ? 'avatar-gold' : 'avatar-rose'}`} aria-hidden="true">
          {post.anonymous ? <span>?</span> : post.author.split(' ').map((part) => part[0]).slice(0, 2).join('')}
        </div>
        <div className="post-author-block">
          <div className="author-line"><span className="author-name">{post.anonymous ? `Anonymous ${post.role}` : post.author}</span><span className="role-label">{post.role}</span></div>
          <div className="post-meta-line"><span>{post.time}</span><span className="meta-dot">·</span><span className={`post-category-label ${categoryTones[post.category] ?? 'category-orange'}`}>{CategoryIcon ? <CategoryIcon size={13} weight="duotone" /> : <Building2 size={13} weight="duotone" />}{post.category}</span></div>
        </div>
        {post.kind === 'announcement' && <span className="announcement-pill"><span className="announcement-dot" />Announcement</span>}
        {post.kind === 'issue' && post.status && <span className={`status-pill ${statusClass[post.status]}`}><StatusIcon size={13} weight="duotone" />{post.status}</span>}
        <div className="post-menu-wrap">
          <button className="icon-button menu-button" aria-label="Post actions" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><MoreHorizontal size={20} /></button>
          {menuOpen && <div className="post-menu" role="menu">
            {post.kind === 'issue' && own && <button role="menuitem" onClick={() => { onResolve(post); setMenuOpen(false) }}><Check size={15} />{post.status === 'Resolved' ? 'Reopen issue' : 'Mark resolved'}</button>}
            {canRespond(post) && <button role="menuitem" onClick={() => { onResponse(post); setMenuOpen(false) }}><MessageSquareText size={15} />Add official response</button>}
            {onModerate && <><button role="menuitem" onClick={() => { onModerate(post, 'keep'); setMenuOpen(false) }}><Check size={15} />Keep visible</button><button role="menuitem" onClick={() => { onModerate(post, 'hide'); setMenuOpen(false) }}><Flag size={15} />Hide from feed</button></>}
            {!own && !onModerate && <button role="menuitem" onClick={() => { onReport(post); setMenuOpen(false) }}><Flag size={15} />Report post</button>}
            <button role="menuitem" onClick={() => setMenuOpen(false)}><Bookmark size={15} />Save for later</button>
          </div>}
        </div>
      </div>

      {post.target && <div className="target-row"><span className="target-label">For</span> {post.target}</div>}
      <div className="post-content">
        <h2 className="post-title">{post.title}</h2>
        <p className="post-body">{post.body}</p>
      </div>
      {post.location && <div className="location-row"><MapPin size={14} /><span>{post.location}</span></div>}
      {post.image && <div className="post-image-wrap"><img src={post.image} alt={`Photo related to: ${post.title}`} className="post-image" /></div>}
      {post.confidential && <div className="confidential-note"><CircleAlert size={15} /><span>Visible only to you and an authorized independent reviewer.</span></div>}
      {post.response && <div className="official-response"><div className="response-heading"><span className="response-icon"><Wrench size={14} /></span><strong>{post.response.author}</strong><span className="official-tag">Official response</span><span className="response-time">{post.response.time}</span></div><p>{post.response.text}</p></div>}
      <div className="post-footer">
        <div className="post-counts">{post.kind === 'issue' ? <><span className="star-count-icon"><Star size={13} weight="fill" /></span><span>{post.stars} {post.stars === 1 ? 'person supports' : 'people support'}</span></> : <span className="announcement-footer">{post.target}</span>}</div>
        <div className="post-actions">
          {post.kind === 'issue' && <button className={`action-button star-action ${post.starred ? 'is-starred' : ''}`} aria-pressed={!!post.starred} onClick={() => onStar(post.id)}><Star size={17} weight={post.starred ? 'fill' : 'regular'} /><span>{post.starred ? 'Supported' : 'Star'}</span></button>}
          {canRespond(post) && <button className="action-button" onClick={() => onResponse(post)}><MessageSquareText size={16} /><span>Respond</span></button>}
          {own && post.kind === 'issue' && <button className="action-button" onClick={() => onResolve(post)}><StatusIcon size={16} /><span>{post.status === 'Resolved' ? 'Reopen' : 'Resolve'}</span></button>}
        </div>
      </div>
    </article>
  )
}
