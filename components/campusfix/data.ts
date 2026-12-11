import { ArmchairIcon as Armchair, BuildingsIcon as Building2, ClipboardTextIcon as ClipboardList, DropIcon as Droplets, GraduationCapIcon as GraduationCap, MonitorIcon as MonitorCog, PresentationIcon as Presentation, SparkleIcon as Sparkles, WifiHighIcon as Wifi, WrenchIcon as Wrench, LightningIcon as Zap } from '@phosphor-icons/react'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'

export type Role = 'Student' | 'Teacher' | 'University Staff' | 'University Office'
export type Status = 'Open' | 'In Progress' | 'Resolved'
export type PostKind = 'issue' | 'announcement'

export type CampusPost = {
  id: string
  kind: PostKind
  author: string
  role: Role
  anonymous?: boolean
  time: string
  category: string
  group: 'Dormitory' | 'University' | 'Campus'
  title: string
  body: string
  location?: string
  status?: Status
  stars: number
  starred?: boolean
  target?: string
  image?: string
  response?: { author: string; role: Role; time: string; text: string }
  confidential?: boolean
  moderation?: 'Pending review' | 'Flagged'
}

export const roleProfiles: Record<Role, { name: string; initials: string; tint: string; department: string }> = {
  Student: { name: 'Mina S.', initials: 'MS', tint: 'avatar-rose', department: 'Student community' },
  Teacher: { name: 'Narin P.', initials: 'NP', tint: 'avatar-blue', department: 'Faculty of Business' },
  'University Staff': { name: 'Krit W.', initials: 'KW', tint: 'avatar-green', department: 'Campus services' },
  'University Office': { name: 'Office of Student Affairs', initials: 'SA', tint: 'avatar-gold', department: 'University office' },
}

export const initialPosts: CampusPost[] = [
  {
    id: 'fan-e', kind: 'issue', author: 'Anonymous Student', role: 'Student', anonymous: true, time: '12 min ago',
    category: 'Electrical & Appliances', group: 'Dormitory', title: 'The ceiling fan in Building E keeps stopping',
    body: 'The fan in the shared study area stops after a few minutes and starts again on its own. It has been happening since yesterday evening. Could someone take a look?',
    location: 'Dormitory · Building E, shared study area', status: 'Open', stars: 18,
    image: '/images/demo-study-fan.png',
  },
  {
    id: 'wifi-204', kind: 'issue', author: 'Pimchanok R.', role: 'Student', time: '38 min ago',
    category: 'IT & Internet', group: 'University', title: 'Wi-Fi keeps dropping in classroom 204',
    body: 'The connection has been unstable during our afternoon lectures this week. It disconnects for a few minutes at a time, especially when the room is full.',
    location: 'Academic Building · Room 204', status: 'In Progress', stars: 12,
    image: '/images/demo-classroom-wifi.png',
    response: { author: 'Campus IT Support', role: 'University Staff', time: '18 min ago', text: 'We have logged this with the network team and are checking the access point in this room.' },
  },
  {
    id: 'projector', kind: 'issue', author: 'Aj. Niran P.', role: 'Teacher', time: '2 hr ago',
    category: 'Classroom & Equipment', group: 'University', title: 'Projector in the west lecture hall is back online',
    body: 'The projector lamp and connection have both been checked. It is working normally again for today’s classes. Thank you to the facilities team for the quick help.',
    location: 'Academic Building · West lecture hall', status: 'Resolved', stars: 9,
    image: '/images/demo-projector.png',
    response: { author: 'Facilities Team', role: 'University Staff', time: '1 hr ago', text: 'Replacement cable installed and tested with the classroom system.' },
  },
  {
    id: 'water', kind: 'issue', author: 'Thanawat K.', role: 'Student', time: '3 hr ago',
    category: 'Water & Plumbing', group: 'Dormitory', title: 'Low water pressure near the dorm common room',
    body: 'Water pressure is noticeably lower on this floor since this morning. The sinks still work, but the showers are difficult to use.',
    location: 'Dormitory · Building C, common area', status: 'Open', stars: 7,
    image: '/images/demo-dorm-water.png',
  },
  {
    id: 'academic', kind: 'issue', author: 'Anonymous Student', role: 'Student', anonymous: true, time: 'Yesterday',
    category: 'Academic & Teaching Feedback', group: 'University', title: 'A request for clearer written assignment instructions',
    body: 'It would help to have the rubric and submission format in one place before the next assignment. I’m sharing this privately for review so it can be handled constructively.',
    location: 'Academic feedback', status: 'Open', stars: 0, confidential: true, moderation: 'Pending review',
  },
  {
    id: 'registration', kind: 'announcement', author: 'Office of Student Affairs', role: 'University Office', time: 'Yesterday',
    category: 'Student services', group: 'Campus', title: 'A reminder: registration window opens Monday',
    body: 'Course registration for the upcoming term opens Monday at 9:00 AM. Please review your study plan and check the student portal for the latest registration guide.',
    target: 'All students', stars: 0,
  },
  {
    id: 'network', kind: 'announcement', author: 'Campus IT Support', role: 'University Staff', time: 'Yesterday',
    category: 'IT & Internet', group: 'Campus', title: 'Planned network maintenance this weekend',
    body: 'Campus Wi-Fi may be briefly unavailable Saturday from 11:00 PM to 1:00 AM while routine network maintenance is carried out. Thank you for your understanding.',
    target: 'All campus', stars: 0, image: '/images/demo-network-notice.png',
  },
  {
    id: 'class-activity', kind: 'announcement', author: 'Aj. Niran P.', role: 'Teacher', time: '2 days ago',
    category: 'Academic', group: 'Campus', title: 'Guest speaker session: building a first business',
    body: 'Students are welcome to join a conversation with local founders this Thursday. Bring questions about early-stage ideas and launching a small venture.',
    target: 'Students', stars: 0, image: '/images/demo-campus-event.png',
  },
]

export const issueCategories = {
  Dormitory: ['Electrical & Appliances', 'Water & Plumbing', 'Furniture & Room Facilities', 'Internet & Connectivity', 'Cleanliness & Shared Areas', 'Other Dormitory Issues'],
  University: ['Classroom & Equipment', 'IT & Internet', 'Academic & Teaching Feedback', 'Administration & Student Services', 'Campus Facilities & Cleanliness', 'Other University Issues'],
}

export const categoryIcons: Record<string, PhosphorIcon> = {
  'Electrical & Appliances': Zap,
  'Water & Plumbing': Droplets,
  'Furniture & Room Facilities': Armchair,
  'Internet & Connectivity': Wifi,
  'Cleanliness & Shared Areas': Sparkles,
  'Other Dormitory Issues': Wrench,
  'Classroom & Equipment': Presentation,
  'IT & Internet': MonitorCog,
  'Academic & Teaching Feedback': GraduationCap,
  'Administration & Student Services': ClipboardList,
  'Campus Facilities & Cleanliness': Building2,
  'Other University Issues': ClipboardList,
}

export const categoryTones: Record<string, string> = {
  'Electrical & Appliances': 'category-orange',
  'Water & Plumbing': 'category-blue',
  'Furniture & Room Facilities': 'category-gold',
  'Internet & Connectivity': 'category-blue',
  'Cleanliness & Shared Areas': 'category-green',
  'Other Dormitory Issues': 'category-neutral',
  'Classroom & Equipment': 'category-purple',
  'IT & Internet': 'category-blue',
  'Academic & Teaching Feedback': 'category-purple',
  'Administration & Student Services': 'category-green',
  'Campus Facilities & Cleanliness': 'category-orange',
  'Other University Issues': 'category-neutral',
  'Student services': 'category-green',
  'Academic': 'category-purple',
}
