import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { BottomSheet, KeyboardInput, KeyboardTextarea, useKeyboard, useKeyboardInsets } from "./mobile";
import { BellIcon, CalendarIcon, ChatBubbleIcon, CheckIcon, ChevronRightIcon, ClockIcon, DotsHorizontalIcon, GlobeIcon, HeartIcon, LockClosedIcon, MagnifyingGlassIcon, PaperPlaneIcon, PersonIcon, PlusIcon } from "@radix-ui/react-icons";
import "./community-events.css";
import "./circle-module.css";

export type CommunityIcon = "globe" | "heart" | "coffee" | "walk";
export type Community = {id:string;name:string;category:string;area:string;description:string;rules:string;organizer:string;members:string[];moderators:string[];requests:string[];invitations:string[];removed:string[];joinPolicy:"open"|"approval";audience:"all"|"women";icon?:CommunityIcon;muted?:boolean;status:"active"|"closed"};
export type Event = {id:string;title:string;category:string;description:string;date:string;start:string;end:string;venue:string;area:string;capacity:number;joinPolicy:"open"|"approval";communityId?:string;organizer:string;confirmed:string[];requests:string[];invitations:string[];checkedIn:string[];instructions:string;status:"published"|"live"|"completed"|"cancelled";version:number;needsReconfirm?:string[];feedback?:Record<string,{met:string[];safe:boolean;meetAgain:string[]}>};
export type CommunityMessage = {id:string;from:string;text:string;at:string;status:"sent"|"held";kind?:"text"|"plan"|"event";entityId?:string;pinned?:boolean;removed?:boolean};
export type CommunityEventsState = {communities:Community[];events:Event[];messages:Record<string,CommunityMessage[]>;reads:Record<string,number>};
export type PlanLink = {id:string;title:string;status:string;origin:string;joined:boolean;date:string;time:string;venue:string;capacity:number;people:string[];communityId?:string;eventId?:string;audience?:string;circleName?:string};
export type CommunityPlanStart = {kind:"community";communityId:string;communityName:string};
export type EventPlanStart = {kind:"event";event:Event};
export type CommunityEventTarget = {communityId?:string;eventId?:string};
export type ModuleRoute = "overview"|"communities"|"discover-communities"|"community"|"community-create"|"community-created"|"community-manage"|"community-chat"|"community-members"|"community-requests"|"community-invite"|"events"|"your-events"|"discover-events"|"event"|"event-create"|"event-created"|"event-requests"|"event-guests"|"event-invite";

const day=(offset:number)=>{const value=new Date();value.setDate(value.getDate()+offset);return value.toISOString().slice(0,10);};
const schedule=(date:string,time:string)=>new Date(date+"T"+time);
const pretty=(date:string,time?:string)=>new Date(date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})+(time?" at "+time:"");
const current=(event:Event)=>event.status==="published"||event.status==="live";
const eventActive=(event:Event)=>event.status==="live"||(event.status==="published"&&schedule(event.date,event.end)>new Date());
const member=(community:Community)=>community.members.includes("You");
const owner=(community:Community)=>community.organizer==="You";
const canManage=(community:Community)=>owner(community)||community.moderators.includes("You");
const countConfirmed=(event:Event)=>event.confirmed.length;
const safeMessage=(text:string)=>/https?:\/\/|@\w+|\b\d{7,}\b/i.test(text)?"held":"sent";

const CoffeeSvg=()=> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M17 10h2a3 3 0 0 1 0 6h-2M3 21h16M8 3c-1 1-.2 2 0 3m4-3c-1 1-.2 2 0 3"/></svg>;
const CommunityBadgeIcon=({icon}:{icon?:CommunityIcon})=>icon==="heart"?<HeartIcon/>:icon==="coffee"?<CoffeeSvg/>:<GlobeIcon/>;
const communityIconChoices:[CommunityIcon,string][]=[["globe","Community"],["heart","Social"],["coffee","Food & Chat"],["walk","Outdoors"]];

export const seedCommunityEvents=():CommunityEventsState=>({
  communities:[
    {id:"weekend-explorers",name:"Weekend Explorers",category:"Day Trips & Outdoors",area:"JLT",description:"Easy plans, new corners of Dubai, and familiar faces along the way.",rules:"Be kind. Meet in public. Respect every yes and no.",organizer:"Maya",members:["You","Maya","Priya"],moderators:[],requests:[],invitations:[],removed:[],joinPolicy:"open",audience:"all",icon:"walk",status:"active"},
    {id:"dubai-food-table",name:"Dubai Food Table",category:"Food & Drinks",area:"JLT",description:"Good conversations usually begin around a table.",rules:"Share the table, show up, and make everyone feel welcome.",organizer:"You",members:["You","Sara"],moderators:[],requests:["Noor"],invitations:[],removed:[],joinPolicy:"approval",audience:"all",icon:"coffee",status:"active"},
    {id:"movie-nights",name:"Movie Nights",category:"Going Out",area:"Dubai Marina",description:"A film is better when you can talk about it afterwards.",rules:"Keep the conversation friendly and choose public venues.",organizer:"Leila",members:["Leila","Rana"],moderators:[],requests:[],invitations:[],removed:[],joinPolicy:"approval",audience:"all",icon:"heart",status:"active"},
    {id:"marina-walkers",name:"Marina Walkers",category:"Sports & Fitness",area:"Dubai Marina",description:"Walks that make the week feel a little lighter.",rules:"Respect comfort and privacy. Stay in public spaces.",organizer:"Rana",members:["Rana","Leila"],moderators:[],requests:[],invitations:[],removed:[],joinPolicy:"open",audience:"women",icon:"walk",status:"active"}
  ],
  events:[
    {id:"sunset-jbr",title:"Sunset walk at JBR",category:"Day Trips & Outdoors",description:"A relaxed walk by the water, with time to stop and talk.",date:day(3),start:"18:00",end:"19:30",venue:"JBR Beach promenade, Dubai",area:"JBR",capacity:12,joinPolicy:"open",communityId:"weekend-explorers",organizer:"Maya",confirmed:["Maya","Priya"],requests:[],invitations:["You"],checkedIn:[],instructions:"Meet beside the public entrance to the promenade.",status:"published",version:1},
    {id:"karak-stories",title:"Karak and stories at the Creek",category:"Food & Drinks",description:"A little food, a little conversation, and a new view of the city.",date:day(5),start:"17:30",end:"19:00",venue:"Al Seef promenade, Dubai",area:"Al Seef",capacity:8,joinPolicy:"approval",communityId:"dubai-food-table",organizer:"You",confirmed:["You","Sara"],requests:["Noor"],invitations:[],checkedIn:[],instructions:"Meet at the public waterfront entrance.",status:"published",version:1},
    {id:"last-month-walk",title:"Morning walk in JLT",category:"Sports & Fitness",description:"A simple city walk with good company.",date:day(-30),start:"08:00",end:"09:00",venue:"JLT Park, Dubai",area:"JLT",capacity:10,joinPolicy:"open",communityId:"weekend-explorers",organizer:"Maya",confirmed:["You","Maya"],requests:[],invitations:[],checkedIn:["You","Maya"],instructions:"",status:"completed",version:1}
  ],
  messages:{"weekend-explorers":[{id:"weekend-hello",from:"Maya",text:"Who is up for exploring somewhere new this weekend?",at:new Date().toISOString(),status:"sent"}],"dubai-food-table":[{id:"food-hello",from:"Sara",text:"Karak at the Creek sounds lovely.",at:new Date().toISOString(),status:"sent"}]},
  reads:{}
});

type Props={
  guest:boolean;tier:"Buddy"|"Close Buddy";memberName:string;phone:string;womenOnly?:boolean;
  categories:string[];area:string;connections:string[];yaarsCount?:number;
  state:CommunityEventsState;setState:Dispatch<SetStateAction<CommunityEventsState>>;
  plans:PlanLink[];photoFor:(name:string)=>string;
  onSetup:(route?:ModuleRoute,id?:string)=>void;
  onSwitchSocialTab?:(tab:"circles"|"yaars")=>void;
  onOpenPlan:(id:string)=>void;onCreatePlan:(context:CommunityPlanStart|EventPlanStart)=>void;
  onProfile:(name:string)=>void;onNotice:(text:string,target:CommunityEventTarget)=>void;
  onEventCancelled:(id:string)=>void;onEventRescheduled:(id:string)=>void;onEventLeft:(id:string)=>void;
  initialRoute?:ModuleRoute;initialId?:string;
};

export default function CommunityEventsModule(props:Props){
  const {guest,state,setState,plans,photoFor,categories,onSetup,onSwitchSocialTab,onOpenPlan,onCreatePlan,onProfile,onNotice,onEventCancelled,onEventRescheduled,onEventLeft}=props;
  const keyboard=useKeyboard();
  const keyboardInsets=useKeyboardInsets();
  const [route,setRoute]=useState<ModuleRoute>(props.initialRoute||"overview");
  const [stack,setStack]=useState<ModuleRoute[]>([]);
  const [communityId,setCommunityId]=useState(props.initialId||"weekend-explorers");
  const [eventId,setEventId]=useState(props.initialId||"sunset-jbr");
  const [sheet,setSheet]=useState("");
  const [notice,setNotice]=useState("");
  const [socialSearchOpen,setSocialSearchOpen]=useState(false);
  const [showFilters,setShowFilters]=useState(false);
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("All");
  const [areaFilter,setAreaFilter]=useState("All");
  const [dateFilter,setDateFilter]=useState("");
  const [commTabFilter,setCommTabFilter]=useState<"Mine"|"Discover">("Mine");
  const [commEventTab,setCommEventTab]=useState<"Upcoming"|"Past">("Upcoming");
  const [listFilter,setListFilter]=useState<"All"|"Created"|"Joined"|"Past">("All");
  const [chatText,setChatText]=useState("");
  const [selectedNames,setSelectedNames]=useState<string[]>([]);
  const [reportText,setReportText]=useState("");
  const [person,setPerson]=useState("");
  const [justCreated,setJustCreated]=useState<"community"|"event"|null>(null);
  const [commDraft,setCommDraft]=useState({name:"",category:categories[0]||"",area:props.area||"JLT",description:"",rules:"Be kind, meet in public, and respect everyone's choices.",joinPolicy:"open" as Community["joinPolicy"],audience:"all" as Community["audience"],icon:"globe" as CommunityIcon});
  const [eventDraft,setEventDraft]=useState({title:"",category:categories[0]||"",description:"",date:day(2),start:"18:00",end:"19:30",venue:"",area:props.area||"JLT",capacity:10,joinPolicy:"open" as Event["joinPolicy"],instructions:""});
  const [editing,setEditing]=useState(false);
  const [messageAction,setMessageAction]=useState("");
  const scrollRef=useRef<Record<string,number>>({});
  const community=state.communities.find(item=>item.id===communityId);
  const event=state.events.find(item=>item.id===eventId);
  const activeMember=!guest&&Boolean(community&&member(community));
  const eventConfirmed=!guest&&Boolean(event?.confirmed.includes("You"));
  const eventRequested=!guest&&Boolean(event?.requests.includes("You"));
  const eventInvited=!guest&&Boolean(event?.invitations.includes("You"));
  const eventNeedsReconfirm=Boolean(event?.needsReconfirm?.includes("You"));
  const eventPlan=!guest&&event&&plans.find(plan=>plan.eventId===event.id&&plan.joined&&!["cancelled","completed","passed"].includes(plan.status));
  const screenNode=document.querySelector<HTMLElement>('[data-testid="device-screen"]');
  const ownCommunities=guest?[]:state.communities.filter(item=>member(item));
  const invitedCommunities=guest?[]:state.communities.filter(item=>!member(item)&&item.invitations.includes("You")&&item.status==="active");
  const ownEvents=guest?[]:state.events.filter(item=>item.organizer==="You"||item.confirmed.includes("You")||item.requests.includes("You"));
  const unread=(id:string)=>Math.max(0,(state.messages[id]||[]).filter(item=>item.from!=="You"&&!item.removed&&item.status==="sent").length-(state.reads[id]||0));
  const updateCommunity=(id:string,patch:Partial<Community>)=>setState(old=>({...old,communities:old.communities.map(item=>item.id===id?{...item,...patch}:item)}));
  const updateEvent=(id:string,patch:Partial<Event>)=>setState(old=>({...old,events:old.events.map(item=>item.id===id?{...item,...patch}:item)}));
  const scrollNode=()=>document.querySelector<HTMLElement>(".dashboard-scroll .mobile-scroll");
  const go=(next:ModuleRoute)=>{keyboard.hide();scrollRef.current[route]=scrollNode()?.scrollTop||0;setStack(old=>[...old,route]);setRoute(next);setNotice("");};
  const back=()=>{keyboard.hide();if(sheet){setSheet("");return;}if(socialSearchOpen){setSocialSearchOpen(false);return;}setJustCreated(null);setRoute(stack[stack.length-1]||"overview");setStack(old=>old.slice(0,-1));setNotice("");};
  useEffect(()=>{const timer=window.setTimeout(()=>{const node=scrollNode();if(node)node.scrollTop=scrollRef.current[route]||0;},40);return()=>window.clearTimeout(timer);},[route]);

  const openCommunity=(id:string)=>{setCommunityId(id);setJustCreated(null);setCommEventTab("Upcoming");go("community");};
  const openEvent=(id:string)=>{setEventId(id);setJustCreated(null);go("event");};
  const addMessage=(id:string,item:CommunityMessage)=>setState(old=>({...old,messages:{...old.messages,[id]:[...(old.messages[id]||[]),item]}}));
  const announce=(text:string,target:CommunityEventTarget)=>{setNotice(text);onNotice(text,target);};
  const eligibleCommunity=(item:Community)=>!guest&&(item.audience!=="women"||Boolean(props.womenOnly))&&!item.removed.includes("You")&&item.status==="active";
  const eventVisible=(item:Event)=>!item.communityId||(!guest&&state.communities.some(group=>group.id===item.communityId&&member(group)));
  const eligibleEvent=(item:Event)=>!guest&&eventVisible(item)&&item.status==="published"&&schedule(item.date,item.end)>new Date();
  const wrap=(title:string,content:React.ReactNode,right?:React.ReactNode)=><><header className="ce-header"><button aria-label="Back" onClick={back}>‹</button><strong>{title}</strong>{right||<span/>}</header>{content}</>;

  const startCommunityCreate=()=>{
    if(guest){setSheet("activation");return;}
    setEditing(false);
    setCommDraft({name:"",category:categories[0]||"Food & Drinks",area:props.area||"JLT",description:"",rules:"Be kind, meet in public, and respect everyone's choices.",joinPolicy:"open",audience:"all",icon:"globe"});
    go("community-create");
  };

  const saveCommunity=()=>{
    if(guest){setSheet("activation");return;}
    const name=commDraft.name.trim(),area=commDraft.area.trim(),rules=commDraft.rules.trim();
    if(!name||!commDraft.category||!area||!rules){setNotice("Add a name, activity, area and community rules to continue.");return;}
    if(state.communities.some(item=>item.id!==(editing?communityId:"")&&item.name.toLowerCase()===name.toLowerCase())){setNotice("That community name is already in use.");return;}
    if(editing){
      if(!community||!owner(community))return;
      const changed=community.rules!==rules||community.joinPolicy!==commDraft.joinPolicy||community.audience!==commDraft.audience;
      updateCommunity(community.id,{name,category:commDraft.category,area,description:commDraft.description.trim(),rules,joinPolicy:commDraft.joinPolicy,audience:commDraft.audience,icon:commDraft.icon});
      if(changed)announce("Community details updated.",{communityId:community.id});
      go("community");
      return;
    }
    if(props.tier==="Buddy"&&ownCommunities.length>=3){setNotice("Buddy includes up to 3 communities. Leave one or explore Close Buddy.");return;}
    const id="community-"+Date.now();
    const item:Community={id,name,category:commDraft.category,area,description:commDraft.description.trim(),rules,joinPolicy:commDraft.joinPolicy,audience:commDraft.audience,icon:commDraft.icon,organizer:"You",members:["You"],moderators:[],requests:[],invitations:[],removed:[],status:"active"};
    setState(old=>({...old,communities:[item,...old.communities],messages:{...old.messages,[id]:[]}}));
    setCommunityId(id);
    setJustCreated("community");
    announce(name+" is live!",{communityId:id});
    setStack(old=>old.filter(r=>r!=="community-create"));
    setRoute("community");
  };

  const joinCommunity=(target?:Community)=>{
    const item=target||community;
    if(!item)return;
    if(guest){setSheet("activation");return;}
    if(!eligibleCommunity(item)){
      setNotice(item.audience==="women"?"This is a women-only community. Enable Women-only matching in your preferences to join.":"This community is not available to join.");
      return;
    }
    if(member(item))return;
    if(props.tier==="Buddy"&&ownCommunities.length>=3){setNotice("Buddy includes up to 3 communities. Leave one before joining another.");return;}
    if(item.joinPolicy==="approval"&&!item.invitations.includes("You")){
      updateCommunity(item.id,{requests:[...new Set([...item.requests,"You"])]});
      announce("Request sent to "+item.name+".",{communityId:item.id});
      // Demo simulation: organizer approves after 3.5s so testers can experience the full flow
      window.setTimeout(()=>{
        setState(old=>({...old,communities:old.communities.map(c=>c.id===item.id&&c.requests.includes("You")?{...c,requests:c.requests.filter(n=>n!=="You"),members:[...new Set([...c.members,"You"])]}:c)}));
        onNotice("You were approved to join "+item.name+"!",{communityId:item.id});
      },3500);
      return;
    }
    updateCommunity(item.id,{members:[...new Set([...item.members,"You"])],invitations:item.invitations.filter(name=>name!=="You"),requests:item.requests.filter(name=>name!=="You")});
    announce("You joined "+item.name+"!",{communityId:item.id});
  };

  const declineCommunityInvite=(item:Community)=>{
    updateCommunity(item.id,{invitations:item.invitations.filter(name=>name!=="You")});
    setNotice("Invitation declined.");
  };

  const withdrawCommunity=()=>{if(!community)return;updateCommunity(community.id,{requests:community.requests.filter(name=>name!=="You")});setNotice("Your request was withdrawn.");};
  const reviewCommunity=(name:string,approve:boolean)=>{if(!community||!canManage(community)||!community.requests.includes(name))return;updateCommunity(community.id,{requests:community.requests.filter(person=>person!==name),members:approve?[...new Set([...community.members,name])]:community.members});announce(name+(approve?" joined "+community.name+".":" was not added."),{communityId:community.id});};
  const leaveCommunity=()=>{if(!community||!member(community))return;if(owner(community)){setSheet("owner-leave");return;}const linked=state.events.filter(item=>item.communityId===community.id&&item.confirmed.includes("You")&&current(item));setState(old=>({...old,communities:old.communities.map(item=>item.id===community.id?{...item,members:item.members.filter(name=>name!=="You"),moderators:item.moderators.filter(name=>name!=="You")}:item),events:old.events.map(item=>item.communityId===community.id?{...item,confirmed:item.confirmed.filter(name=>name!=="You"),requests:item.requests.filter(name=>name!=="You"),invitations:item.invitations.filter(name=>name!=="You"),checkedIn:item.checkedIn.filter(name=>name!=="You")}:item)}));linked.forEach(item=>onEventLeft(item.id));setSheet("");announce("You left "+community.name+".",{communityId:community.id});setRoute("overview");};

  const startEventCreate=(linked?:Community)=>{
    if(guest){setSheet("activation");return;}
    if(linked&&!member(linked)){setNotice("Join the community before creating an event for it.");return;}
    setEditing(false);
    setEventDraft({title:"",category:linked?.category||categories[0]||"Food & Drinks",description:"",date:day(2),start:"18:00",end:"19:30",venue:"",area:linked?.area||props.area||"JLT",capacity:10,joinPolicy:"open",instructions:""});
    setCommunityId(linked?.id||"");
    go("event-create");
  };

  const saveEvent=()=>{
    if(guest){setSheet("activation");return;}
    const title=eventDraft.title.trim(),venue=eventDraft.venue.trim(),area=eventDraft.area.trim();
    if(!title||!eventDraft.category||!venue||!area||!eventDraft.date||!eventDraft.start||!eventDraft.end||!Number.isInteger(eventDraft.capacity)||eventDraft.capacity<2){setNotice("Add a title, activity, future time, public place and at least 2 spots.");return;}
    if(schedule(eventDraft.date,eventDraft.start)<=new Date()||schedule(eventDraft.date,eventDraft.end)<=schedule(eventDraft.date,eventDraft.start)){setNotice("Choose a future start time, with an end time after it.");return;}
    if(editing){
      if(!event||event.organizer!=="You")return;
      if(eventDraft.capacity<event.confirmed.length){setNotice("Capacity cannot be lower than confirmed attendees.");return;}
      const material=event.date!==eventDraft.date||event.start!==eventDraft.start||event.end!==eventDraft.end||event.venue!==venue||event.area!==area;
      updateEvent(event.id,{title,category:eventDraft.category,description:eventDraft.description.trim(),date:eventDraft.date,start:eventDraft.start,end:eventDraft.end,venue,area,capacity:eventDraft.capacity,joinPolicy:eventDraft.joinPolicy,instructions:eventDraft.instructions.trim(),version:event.version+1,needsReconfirm:material?event.confirmed.filter(name=>name!=="You"):event.needsReconfirm});
      if(material){onEventRescheduled(event.id);announce("Event updated. Attendees will be notified.",{eventId:event.id});}else announce("Event details saved.",{eventId:event.id});
      go("event");
      return;
    }
    if(communityId&&!state.communities.some(item=>item.id===communityId&&member(item))){setNotice("This community is no longer available.");return;}
    const id="event-"+Date.now();
    const item:Event={id,title,category:eventDraft.category,description:eventDraft.description.trim(),date:eventDraft.date,start:eventDraft.start,end:eventDraft.end,venue,area,capacity:eventDraft.capacity,joinPolicy:eventDraft.joinPolicy,communityId:communityId||undefined,organizer:"You",confirmed:["You"],requests:[],invitations:[],checkedIn:[],instructions:eventDraft.instructions.trim(),status:"published",version:1};
    setState(old=>({...old,events:[item,...old.events],messages:communityId?{...old.messages,[communityId]:[...(old.messages[communityId]||[]),{id:"linked-event-"+id,from:"You",text:"Hosted a free event: "+item.title,at:new Date().toISOString(),status:"sent",kind:"event",entityId:id}]}:old.messages}));
    setEventId(id);
    setJustCreated("event");
    announce("Your free event is live!",{eventId:id});
    setStack(old=>old.filter(r=>r!=="event-create"));
    setRoute("event");

    // Demo simulation: a member responds after 2s so the host sees live guest/request activity
    const responder=communityId?(state.communities.find(c=>c.id===communityId)?.members.find(m=>m!=="You")||"Maya"):"Maya";
    window.setTimeout(()=>{
      setState(old=>({...old,events:old.events.map(ev=>{
        if(ev.id!==id||ev.status!=="published")return ev;
        if(ev.joinPolicy==="approval")return ev.requests.includes(responder)?ev:{...ev,requests:[...ev.requests,responder]};
        return ev.confirmed.includes(responder)||ev.confirmed.length>=ev.capacity?ev:{...ev,confirmed:[...ev.confirmed,responder]};
      })}));
      onNotice(item.joinPolicy==="approval"?`${responder} requested to join ${item.title}`:`${responder} is going to ${item.title}`,{eventId:id});
    },2000);
  };

  const joinEvent=(target?:Event)=>{
    const item=target||event;
    if(!item)return;
    if(guest){setSheet("activation");return;}
    if(!eligibleEvent(item)){setNotice("This event is no longer available to join.");return;}
    if(item.confirmed.includes("You")||item.requests.includes("You"))return;
    if(item.confirmed.length>=item.capacity){setNotice("This event is full.");return;}
    if(item.joinPolicy==="approval"&&!item.invitations.includes("You")){
      updateEvent(item.id,{requests:[...new Set([...item.requests,"You"])]});
      announce("Request sent to the organizer.",{eventId:item.id});
      return;
    }
    updateEvent(item.id,{confirmed:[...new Set([...item.confirmed,"You"])],invitations:item.invitations.filter(name=>name!=="You")});
    announce("You're going to "+item.title+"!",{eventId:item.id});
  };

  const declineEventInvite=(item:Event)=>{updateEvent(item.id,{invitations:item.invitations.filter(name=>name!=="You")});setNotice("Invitation declined.");};
  const withdrawEvent=()=>{if(!event)return;updateEvent(event.id,{requests:event.requests.filter(name=>name!=="You")});setNotice("Your request was withdrawn.");};
  const reviewEvent=(name:string,approve:boolean)=>{if(!event||event.organizer!=="You"||!event.requests.includes(name))return;if(approve&&event.confirmed.length>=event.capacity){setNotice("The event is already full.");return;}updateEvent(event.id,{requests:event.requests.filter(person=>person!==name),confirmed:approve?[...new Set([...event.confirmed,name])]:event.confirmed});announce(name+(approve?" is confirmed!":" was declined."),{eventId:event.id});};
  const leaveEvent=()=>{if(!event||!event.confirmed.includes("You"))return;if(event.organizer==="You"){setSheet("host-leave");return;}updateEvent(event.id,{confirmed:event.confirmed.filter(name=>name!=="You"),checkedIn:event.checkedIn.filter(name=>name!=="You")});onEventLeft(event.id);setSheet("");announce("You left the event.",{eventId:event.id});};
  const cancelEvent=()=>{if(!event||event.organizer!=="You")return;updateEvent(event.id,{status:"cancelled",requests:[],invitations:[]});onEventCancelled(event.id);setSheet("");announce(event.title+" was cancelled.",{eventId:event.id});};
  const checkInEvent=()=>{if(!event||!eventConfirmed)return;if(eventNeedsReconfirm){setNotice("Confirm the updated event details first.");return;}updateEvent(event.id,{status:"live",checkedIn:[...new Set([...event.checkedIn,"You"])]});announce("You're checked in!",{eventId:event.id});};
  const finishEvent=()=>{if(!event||event.organizer!=="You")return;updateEvent(event.id,{status:"completed"});announce("Event ended.",{eventId:event.id});};
  const sendChat=()=>{if(!community||!member(community)||!chatText.trim())return;const text=chatText.trim();const status=safeMessage(text);addMessage(community.id,{id:"message-"+Date.now(),from:"You",text,at:new Date().toISOString(),status});setChatText("");keyboard.hide();if(status==="held")setNotice("This message is held for review in the demo because it may contain contact details or a link.");};
  const openChat=()=>{if(!community||!member(community))return;setState(old=>({...old,reads:{...old.reads,[community.id]:(old.messages[community.id]||[]).filter(item=>item.from!=="You"&&!item.removed&&item.status==="sent").length}}));go("community-chat");};

  const communityCard=(item:Community)=>{
    const isMem=!guest&&member(item);
    const isReq=!guest&&item.requests.includes("You");
    const isInv=!guest&&item.invitations.includes("You");
    const activeEvtCount=state.events.filter(ev=>ev.communityId===item.id&&current(ev)).length;
    const statusText=isMem?(owner(item)?"Organizer":(unread(item.id)?`${unread(item.id)} unread`:"Member")):isReq?"Pending":isInv?"Invited":item.audience==="women"?"Women only":item.joinPolicy==="approval"?"Ask to join":"Open";
    return <button key={item.id} className="ce-card" onClick={()=>openCommunity(item.id)}>
      <span className="ce-icon"><CommunityBadgeIcon icon={item.icon}/></span>
      <span className="ce-card-copy">
        <span className="ce-card-top-row"><strong>{item.name}</strong><span className={`ce-pill ${isMem?"member":isReq?"pending":isInv?"invited":""}`}>{statusText}</span></span>
        <small>{item.category} · {item.area}</small>
        <small>{item.members.length} {item.members.length===1?"member":"members"}{activeEvtCount>0?` · ${activeEvtCount} free ${activeEvtCount===1?"event":"events"}`:""}</small>
      </span>
      <ChevronRightIcon/>
    </button>;
  };

  const eventCard=(item:Event)=>{
    const spotsLeft=Math.max(0,item.capacity-item.confirmed.length);
    const statusBadge=item.status==="cancelled"?"CANCELLED":item.status==="completed"?"PAST":item.status==="live"?"LIVE NOW":(!guest&&item.organizer==="You")?"HOSTING":(!guest&&item.confirmed.includes("You"))?"GOING":(!guest&&item.requests.includes("You"))?"REQUESTED":(!guest&&item.invitations.includes("You"))?"INVITED":spotsLeft===0?"FULL":"OPEN";
    return <button key={item.id} className="ce-event-card" onClick={()=>openEvent(item.id)}>
      <span className="ce-event-date"><b>{new Date(item.date+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric"})}</b><small>{new Date(item.date+"T12:00:00").toLocaleDateString("en-GB",{month:"short"})}</small></span>
      <span className="ce-card-copy">
        <span className="ce-event-badges"><span className="ce-free-pill">FREE</span><small className="ce-event-status">{statusBadge}</small></span>
        <strong>{item.title}</strong>
        <span>{item.start} · {item.venue}</span>
        <small>{item.confirmed.length} of {item.capacity} going{item.status==="published"&&spotsLeft>0?` · ${spotsLeft} left`:""}</small>
      </span>
      <ChevronRightIcon/>
    </button>;
  };

  const info=(text:string)=><p className="ce-info" role="status">{text}</p>;
  const messageBanner=notice?info(notice):null;
  const eligibleOwnEvent=state.events.filter(item=>item.organizer==="You"||item.confirmed.includes("You")||item.requests.includes("You"));
  const visibleEvents=state.events.filter(item=>eventVisible(item));
  const filteredCommunities=state.communities.filter(item=>item.status==="active"&&(item.name+" "+item.category+" "+item.area+" "+item.description).toLowerCase().includes(query.toLowerCase())&&(category==="All"||item.category===category)&&(areaFilter==="All"||item.area===areaFilter));
  const filteredEvents=visibleEvents.filter(item=>(item.title+" "+item.category+" "+item.area+" "+item.venue).toLowerCase().includes(query.toLowerCase())&&(category==="All"||item.category===category)&&(areaFilter==="All"||item.area===areaFilter)&&(!dateFilter||item.date===dateFilter));
  const accessiblePlans=community?plans.filter(plan=>plan.communityId===community.id&&!["cancelled","completed","passed"].includes(plan.status)):[];
  const communityUpcomingEvents=community?state.events.filter(item=>item.communityId===community.id&&current(item)):[];
  const communityPastEvents=community?state.events.filter(item=>item.communityId===community.id&&["completed","cancelled"].includes(item.status)):[];
  const startCommunityPlan=()=>{if(!community||!member(community))return;onCreatePlan({kind:"community",communityId:community.id,communityName:community.name});};
  const joinableEvent=event&&eventVisible(event)&&event.status==="published"&&schedule(event.date,event.end)>new Date()&&!eventConfirmed&&!eventRequested&&event.confirmed.length<event.capacity;

  const renderSocialTabs=()=>{
    const yaarsTotal=props.yaarsCount??props.connections.length;
    return <>
    <header className="cm-social-header">
      <h1>Social</h1>
      <div className="cm-social-actions">
        <button type="button" className="cm-yaars-btn" aria-label={`My Yaars (${yaarsTotal})`} onClick={()=>{keyboard.hide();onSwitchSocialTab?.("yaars");}}>
          <img src="/meetvoy/yaars-friends.png" alt=""/>
          <span className="cm-yaars-count">{yaarsTotal}</span>
        </button>
        <button type="button" className={"cm-search-trigger "+(socialSearchOpen?"open":"")} aria-label={socialSearchOpen?"Close search":"Search"} aria-expanded={socialSearchOpen} onClick={()=>{if(socialSearchOpen){keyboard.hide();setQuery("");}setSocialSearchOpen(open=>!open);}}>
          <MagnifyingGlassIcon/>
          {socialSearchOpen&&<KeyboardInput autoFocus aria-label="Search communities" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search communities"/>}
        </button>
      </div>
    </header>
    <div className="cm-social-tabs" role="tablist" aria-label="Social sections">
      <button type="button" role="tab" aria-selected="false" onClick={()=>{keyboard.hide();onSwitchSocialTab?.("circles");}}><img src="/meetvoy/circle-linked-hands.png" alt=""/><span>Circles</span></button>
      <button type="button" className="active" role="tab" aria-selected="true"><img src="/meetvoy/communities-group.png" alt=""/><span>Communities</span></button>
    </div>
  </>;
  };

  let content:React.ReactNode;
  if(route==="overview"||route==="communities"||route==="discover-communities"){
    const myComms=filteredCommunities.filter(item=>!guest&&member(item));
    const discoverComms=filteredCommunities.filter(item=>guest||!member(item));
    content=<>
      {renderSocialTabs()}
      <div className="ce-tab-toolbar">
        <div className="ce-filter-row" role="group" aria-label="Community views">
          {([["Mine","My Communities"],["Discover","Discover"]] as const).map(([key,label])=><button key={key} aria-pressed={commTabFilter===key} onClick={()=>setCommTabFilter(key)}>{label}</button>)}
        </div>
      </div>
      {invitedCommunities.length>0&&commTabFilter!=="Discover"&&<section className="ce-section">
        <h2>Invitations</h2>
        {invitedCommunities.map(item=><div className="ce-request" key={item.id}><button className="ce-person" onClick={()=>openCommunity(item.id)}><span className="ce-icon"><CommunityBadgeIcon icon={item.icon}/></span><span><strong>{item.name}</strong><small>{item.category} · {item.area}</small></span><ChevronRightIcon/></button><div><button onClick={()=>joinCommunity(item)}>Accept</button><button onClick={()=>declineCommunityInvite(item)}>Decline</button></div></div>)}
      </section>}
      {commTabFilter==="Mine"&&<section className="ce-section">
        <div className="ce-section-title"><h2>Your communities</h2><small>{myComms.length}</small></div>
        {guest?<p className="ce-empty">Explore public communities below. Complete setup to join or start one.</p>:myComms.length?myComms.map(communityCard):<p className="ce-empty">You haven't joined a community yet. Explore below or start your own.</p>}
      </section>}
      {commTabFilter==="Discover"&&<section className="ce-section">
        <div className="ce-section-title"><h2>Discover communities</h2><small>{discoverComms.length}</small></div>
        {discoverComms.length?discoverComms.map(communityCard):<p className="ce-empty">No communities match your search. Try a different keyword or create one.</p>}
      </section>}
      {messageBanner}
    </>;
  }else if(route==="community"){
    const displayedEvents=commEventTab==="Upcoming"?communityUpcomingEvents:communityPastEvents;
    content=community?wrap(community.name,<>
      <button className="ce-identity" onClick={()=>setSheet("community-identity")}>
        <span className="ce-icon"><CommunityBadgeIcon icon={community.icon}/></span>
        <span><strong>{community.name}</strong><small>{community.description||"A place to keep good company growing."}</small><small>{community.category} · {community.area}</small></span>
        <ChevronRightIcon/>
      </button>

      {justCreated==="community"&&<div className="ce-welcome-banner">
        <div><strong>Your community is live!</strong><small>Invite Yaars or host your first free event below.</small></div>
        <button onClick={()=>{setSelectedNames([]);go("community-invite");}}>Invite Yaars</button>
      </div>}

      {activeMember?<>
        <div className="ce-community-bar">
          <button className="ce-member-pill" onClick={()=>go("community-members")}>
            <span>{community.members.slice(0,3).map(name=><img key={name} src={photoFor(name)} alt=""/>)}</span>
            <strong>{community.members.length} {community.members.length===1?"member":"members"}</strong>
            <ChevronRightIcon/>
          </button>
        </div>

        {canManage(community)&&community.requests.length>0&&<section className="ce-section ce-requests-inline">
          <div className="ce-section-title"><h2>Waiting to join</h2><small>{community.requests.length}</small></div>
          {community.requests.map(name=><div className="ce-request" key={name}><button className="ce-person" onClick={()=>onProfile(name)}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Asked to join {community.name}</small></span><ChevronRightIcon/></button><div><button onClick={()=>reviewCommunity(name,true)}>Approve</button><button onClick={()=>reviewCommunity(name,false)}>Decline</button></div></div>)}
        </section>}

        <section className="ce-section">
          <div className="ce-section-title">
            <h2>Free Events</h2>
            {communityPastEvents.length>0&&<div className="ce-mini-tabs" role="group" aria-label="Event timing"><button className={commEventTab==="Upcoming"?"active":""} onClick={()=>setCommEventTab("Upcoming")}>Upcoming</button><button className={commEventTab==="Past"?"active":""} onClick={()=>setCommEventTab("Past")}>Past</button></div>}
          </div>
          {displayedEvents.length?displayedEvents.map(eventCard):<p className="ce-empty">{commEventTab==="Upcoming"?"No upcoming free events yet. Tap below to host the first one!":"No past events in this community yet."}</p>}
        </section>

        {accessiblePlans.length>0&&<section className="ce-section">
          <div className="ce-section-title"><h2>Community plans</h2><button onClick={startCommunityPlan}>+ New plan</button></div>
          {accessiblePlans.map(plan=><button key={plan.id} className="ce-card" onClick={()=>onOpenPlan(plan.id)}><span className="ce-icon"><CalendarIcon/></span><span className="ce-card-copy"><strong>{plan.title}</strong><small>{pretty(plan.date,plan.time)} · {plan.venue}</small><small>{plan.people.length} of {plan.capacity} coming</small></span><ChevronRightIcon/></button>)}
        </section>}
        {messageBanner}
      </>:<>
        <div className="ce-stats-strip">
          <span><strong>{community.members.length}</strong><small>Members</small></span>
          <span><strong>{communityUpcomingEvents.length}</strong><small>Free events</small></span>
          <span><strong>{community.joinPolicy==="approval"?"Approval":"Open"}</strong><small>{community.audience==="women"?"Women only":"All eligible"}</small></span>
        </div>
        <section className="ce-section"><h2>Community rules</h2><p className="ce-rules">{community.rules}</p><p className="ce-subtle">{community.joinPolicy==="approval"?"The organizer reviews join requests.":"You can join directly and see events & chat right away."}</p></section>
        {!guest&&community.invitations.includes("You")&&<div className="ce-invite-actions"><button className="ce-primary" onClick={()=>joinCommunity(community)}>Accept invitation</button><button className="ce-outline" onClick={()=>declineCommunityInvite(community)}>Decline</button></div>}
        {!guest&&community.requests.includes("You")&&<button className="ce-outline" onClick={withdrawCommunity}>Request sent · Withdraw</button>}
        {messageBanner}
      </>}
    </>,activeMember?<button className="ce-menu-button" aria-label={community&&canManage(community)?"Manage community":"Community options"} onClick={()=>community&&canManage(community)?go("community-manage"):setSheet("community-menu")}><DotsHorizontalIcon/></button>:undefined):wrap("Community unavailable",<p className="ce-empty">This community is no longer available.</p>);
  }else if(route==="community-create"){
    content=wrap(editing?"Edit community":"Create community",<>
      <div className="ce-intro"><p className="ce-eyebrow">{editing?"UPDATE DETAILS":"NEW COMMUNITY"}</p><h1>{editing?"Refresh your community.":"Bring your people together."}</h1><p>One simple page—name it, set who can join, and publish.</p></div>
      <div className="ce-form">
        <fieldset><legend>Icon</legend><div className="ce-icon-row">{communityIconChoices.map(([icon,label])=><button type="button" key={icon} aria-pressed={commDraft.icon===icon} className={commDraft.icon===icon?"selected":""} onClick={()=>setCommDraft(old=>({...old,icon}))}><CommunityBadgeIcon icon={icon}/><span>{label}</span></button>)}</div></fieldset>
        <label>Community name<KeyboardInput aria-label="Community name" value={commDraft.name} maxLength={48} onChange={e=>setCommDraft(old=>({...old,name:e.target.value}))} placeholder="e.g. JLT Morning Walkers"/></label>
        <div className="ce-filter-pair">
          <label>Activity<select value={commDraft.category} onChange={e=>setCommDraft(old=>({...old,category:e.target.value}))}>{categories.map(name=><option key={name}>{name}</option>)}</select></label>
          <label>Area<KeyboardInput aria-label="Community area" value={commDraft.area} onChange={e=>setCommDraft(old=>({...old,area:e.target.value}))} placeholder="JLT"/></label>
        </div>
        <label>About (optional)<KeyboardTextarea aria-label="Community description" value={commDraft.description} onChange={e=>setCommDraft(old=>({...old,description:e.target.value}))} rows={2} maxLength={200} placeholder="What brings people together here?"/></label>
        <fieldset><legend>Who can join?</legend><div className="ce-filter-row"><button type="button" aria-pressed={commDraft.audience==="all"} onClick={()=>setCommDraft(old=>({...old,audience:"all"}))}>All eligible</button><button type="button" aria-pressed={commDraft.audience==="women"} onClick={()=>setCommDraft(old=>({...old,audience:"women"}))}>Women only</button></div></fieldset>
        <fieldset><legend>How do people enter?</legend><div className="ce-filter-row"><button type="button" aria-pressed={commDraft.joinPolicy==="open"} onClick={()=>setCommDraft(old=>({...old,joinPolicy:"open"}))}>Join directly</button><button type="button" aria-pressed={commDraft.joinPolicy==="approval"} onClick={()=>setCommDraft(old=>({...old,joinPolicy:"approval"}))}>Ask first</button></div></fieldset>
        <label>Community rules<KeyboardTextarea aria-label="Community rules" value={commDraft.rules} onChange={e=>setCommDraft(old=>({...old,rules:e.target.value}))} rows={3} maxLength={250}/></label>
        {messageBanner}
      </div>
    </>);
  }else if(route==="community-manage"){
    content=community&&canManage(community)?wrap("Manage community",<><div className="ce-intro"><p className="ce-eyebrow">ORGANIZER HUB</p><h1>{community.name}</h1><p>Manage members, settings, and community events.</p></div><section className="ce-manage-group"><h2>People</h2><button className="ce-card" onClick={()=>go("community-requests")}><span className="ce-icon"><PersonIcon/></span><span className="ce-card-copy"><strong>Join requests</strong><small>{community.requests.length?`${community.requests.length} waiting`:"All caught up"}</small></span><ChevronRightIcon/></button><button className="ce-card" onClick={()=>go("community-members")}><span className="ce-icon"><PersonIcon/></span><span className="ce-card-copy"><strong>Members & moderators</strong><small>{community.members.length} members</small></span><ChevronRightIcon/></button><button className="ce-card" onClick={()=>{setSelectedNames([]);go("community-invite");}}><span className="ce-icon"><PlusIcon/></span><span className="ce-card-copy"><strong>Invite Yaars</strong><small>Send a friendly invite</small></span><ChevronRightIcon/></button></section><section className="ce-manage-group"><h2>Settings & Activities</h2>{owner(community)&&<button className="ce-card" onClick={()=>{setEditing(true);setCommDraft({name:community.name,category:community.category,area:community.area,description:community.description,rules:community.rules,joinPolicy:community.joinPolicy,audience:community.audience,icon:community.icon||"globe"});go("community-create");}}><span className="ce-icon"><GlobeIcon/></span><span className="ce-card-copy"><strong>Edit community details</strong><small>{community.joinPolicy==="approval"?"Approval required":"Open"} · {community.audience==="women"?"Women only":"All eligible"}</small></span><ChevronRightIcon/></button>}<button className="ce-card" onClick={()=>startEventCreate(community)}><span className="ce-icon"><CalendarIcon/></span><span className="ce-card-copy"><strong>Host a free event</strong><small>Members can RSVP directly</small></span><ChevronRightIcon/></button><button className="ce-card" onClick={startCommunityPlan}><span className="ce-icon"><PlusIcon/></span><span className="ce-card-copy"><strong>Create a community plan</strong><small>Casual small-group meetup</small></span><ChevronRightIcon/></button><button className="ce-card" onClick={()=>{updateCommunity(community.id,{muted:!community.muted});setNotice(community.muted?"Updates unmuted.":"Regular updates muted.");}}><span className="ce-icon"><BellIcon/></span><span className="ce-card-copy"><strong>{community.muted?"Unmute updates":"Mute regular updates"}</strong><small>Important updates still appear</small></span><ChevronRightIcon/></button></section><section className="ce-manage-group ce-manage-care"><h2>Care & Control</h2><button className="ce-outline" onClick={()=>setSheet("report")}>Report a concern</button><button className="ce-text" onClick={()=>setSheet("leave-community")}>{owner(community)?"Ownership & leaving":"Leave community"}</button>{messageBanner}</section></>):wrap("Management unavailable",<p className="ce-empty">Organizer or moderator access is needed here.</p>);
  }else if(route==="community-members"){
    content=community&&activeMember?wrap("Members",<><div className="ce-intro"><h1>{community.name}</h1><p>{community.members.length} {community.members.length===1?"member":"members"}</p></div><label className="ce-search"><MagnifyingGlassIcon/><KeyboardInput aria-label="Find a member" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a name"/></label>{community.members.filter(name=>name.toLowerCase().includes(query.toLowerCase())).map(name=><button className="ce-person" key={name} onClick={()=>{setPerson(name);setSheet("member");}}><img src={photoFor(name)} alt=""/><span><strong>{name==="You"?props.memberName||"You":name}</strong><small>{name===community.organizer?"Organizer":community.moderators.includes(name)?"Moderator":"Member"}</small></span><ChevronRightIcon/></button>)}{canManage(community)&&community.invitations.length>0&&<p className="ce-subtle">{community.invitations.length} invitation{community.invitations.length===1?"":"s"} pending reply.</p>}{messageBanner}</>):wrap("Members unavailable",<p className="ce-empty">Join this community to see its members.</p>);
  }else if(route==="community-requests"){
    content=community&&canManage(community)?wrap("Join requests",<><div className="ce-intro"><h1>Requests for {community.name}</h1><p>Approve or decline people asking to join.</p></div>{community.requests.length?community.requests.map(name=><div className="ce-request" key={name}><button className="ce-person" onClick={()=>onProfile(name)}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Asked to join {community.name}</small></span><ChevronRightIcon/></button><div><button onClick={()=>reviewCommunity(name,true)}>Approve</button><button onClick={()=>reviewCommunity(name,false)}>Decline</button></div></div>):<p className="ce-empty">All caught up. New requests will appear here.</p>}{messageBanner}</>):wrap("Requests unavailable",<p className="ce-empty">Organizer access is needed for requests.</p>);
  }else if(route==="community-invite"){
    const choices=props.connections.filter(name=>!community?.members.includes(name)&&!community?.invitations.includes(name)&&!community?.removed.includes(name));
    content=community&&activeMember?wrap("Invite Yaars",<><div className="ce-intro"><h1>Invite to {community.name}</h1><p>They can choose whether to join.</p></div><label className="ce-search"><MagnifyingGlassIcon/><KeyboardInput aria-label="Find Yaars to invite" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a familiar face"/></label>{choices.filter(name=>name.toLowerCase().includes(query.toLowerCase())).map(name=><button key={name} className="ce-person" aria-pressed={selectedNames.includes(name)} onClick={()=>setSelectedNames(old=>old.includes(name)?old.filter(value=>value!==name):[...old,name])}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Your Yaar</small></span><span className="ce-select-mark">{selectedNames.includes(name)&&<CheckIcon/>}</span></button>)}{!choices.length&&<p className="ce-empty">All your Yaars are already in this community or invited.</p>}{messageBanner}</>):wrap("Invitations unavailable",<p className="ce-empty">Join the community first.</p>);
  }else if(route==="community-chat"){
    content=community&&activeMember?wrap(community.name,<><button className="ce-chat-identity" onClick={()=>setSheet("community-identity")}>{community.members.length} members · Community chat <ChevronRightIcon/></button><div className="ce-thread" role="log" aria-label="Community messages">{(state.messages[community.id]||[]).filter(item=>!item.removed).map(item=><article key={item.id} className={"ce-bubble "+(item.from==="You"?"mine":"")}><button className="ce-message-menu" aria-label={"Options for message from "+item.from} onClick={()=>{setMessageAction(item.id);setSheet("message");}}><DotsHorizontalIcon/></button><strong>{item.from==="You"?props.memberName||"You":item.from}</strong>{item.pinned&&<small>PINNED</small>}<p>{item.text}</p>{item.kind==="plan"&&item.entityId&&<button className="ce-inline-link" onClick={()=>onOpenPlan(item.entityId!)}>Open plan</button>}{item.kind==="event"&&item.entityId&&<button className="ce-inline-link" onClick={()=>openEvent(item.entityId!)}>Open event</button>}<small>{item.status==="held"?"Held for review":new Date(item.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}</small></article>)}</div>{!(state.messages[community.id]||[]).length&&<p className="ce-empty">Say hello to kick off the conversation.</p>}{messageBanner}</>):wrap("Conversation unavailable",<p className="ce-empty">Only members can read this conversation.</p>);
  }else if(route==="events"){
    const going=guest?[]:state.events.filter(item=>item.organizer!=="You"&&item.confirmed.includes("You")&&eventActive(item));
    const hosting=guest?[]:state.events.filter(item=>item.organizer==="You"&&eventActive(item));
    const discover=visibleEvents.filter(item=>eventActive(item)&&(guest||(!item.confirmed.includes("You")&&item.organizer!=="You")));
    content=wrap("Free Events",<><div className="ce-intro"><p className="ce-eyebrow">STEP OUT TOGETHER</p><h1>Free events near you.</h1><p>Every event here is free to attend. Join one or host your own.</p></div><div className="ce-action-pair"><button onClick={()=>{setListFilter("All");setQuery("");go("your-events");}}><CalendarIcon/> Your events</button><button onClick={()=>{setQuery("");setCategory("All");go("discover-events");}}><MagnifyingGlassIcon/> Filter all</button></div>{going.length>0&&<section className="ce-section"><h2>You are going</h2>{going.map(eventCard)}</section>}{hosting.length>0&&<section className="ce-section"><h2>You are hosting</h2>{hosting.map(eventCard)}</section>}<section className="ce-section"><h2>Open free events</h2>{discover.length?discover.map(eventCard):<p className="ce-empty">No upcoming events right now. Host one!</p>}</section><button className="ce-primary" onClick={()=>startEventCreate()}>+ Host a free event</button></>);
  }else if(route==="your-events"){
    const listed=(guest?[]:eligibleOwnEvent).filter(item=>(listFilter==="All"||(listFilter==="Created"&&item.organizer==="You")||(listFilter==="Joined"&&item.organizer!=="You"&&(item.confirmed.includes("You")||item.requests.includes("You")))||(listFilter==="Past"&&["completed","cancelled"].includes(item.status)))&&(item.title+" "+item.venue+" "+item.area).toLowerCase().includes(query.toLowerCase()));
    content=wrap("Your events",<><div className="ce-filter-row">{(["All","Created","Joined","Past"] as const).map(value=><button key={value} aria-pressed={listFilter===value} onClick={()=>setListFilter(value)}>{value}</button>)}</div><label className="ce-search"><MagnifyingGlassIcon/><KeyboardInput aria-label="Search your events" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find an event"/></label>{listed.length?listed.map(eventCard):<p className="ce-empty">No events in this view yet.</p>}<button className="ce-primary" onClick={()=>startEventCreate()}>+ Host a free event</button></>);
  }else if(route==="discover-events"){
    const discover=filteredEvents.filter(item=>eventActive(item)&&(guest||!item.confirmed.includes("You")));
    content=wrap("Discover free events",<><label className="ce-search"><MagnifyingGlassIcon/><KeyboardInput aria-label="Search events" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events..."/></label><div className="ce-filter-pair"><label>Activity<select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{categories.map(name=><option key={name}>{name}</option>)}</select></label><label>Area<select value={areaFilter} onChange={e=>setAreaFilter(e.target.value)}><option>All</option>{[...new Set(state.events.map(item=>item.area))].map(name=><option key={name}>{name}</option>)}</select></label></div><label className="ce-date-filter">Date<KeyboardInput type="date" value={dateFilter} onChange={e=>setDateFilter(e.target.value)}/></label>{discover.length?discover.map(eventCard):<p className="ce-empty">No events match your filters.</p>}<button className="ce-soft" onClick={()=>{setQuery("");setCategory("All");setAreaFilter("All");setDateFilter("");}}>Clear filters</button></>);
  }else if(route==="event"){
    const linkedCommunity=event?.communityId?state.communities.find(item=>item.id===event.communityId):undefined;
    const relatedPlans=event?plans.filter(plan=>plan.eventId===event.id&&!["cancelled","completed","passed"].includes(plan.status)):[];
    const hosted=!guest&&event?.organizer==="You";
    content=event&&eventVisible(event)?wrap("Free Event",<>
      <div className="ce-event-hero">
        <span className="ce-event-hero-icon"><CalendarIcon/></span>
        <p className="ce-eyebrow">{event.status==="cancelled"?"CANCELLED":event.status==="completed"?"COMPLETED":hosted?"FREE EVENT · YOU ARE HOSTING":eventConfirmed?"FREE EVENT · YOU ARE GOING":eventRequested?"FREE EVENT · REQUEST PENDING":eventInvited?"FREE EVENT · YOU ARE INVITED":"FREE EVENT"}</p>
        <h1>{event.title}</h1>
        <p>{event.description||"Free to attend · Good company starts with showing up."}</p>
      </div>

      {justCreated==="event"&&<div className="ce-welcome-banner">
        <div><strong>Your free event is live!</strong><small>Community members can now join.</small></div>
        <button onClick={()=>{setSelectedNames([]);go("event-invite");}}>Invite Yaars</button>
      </div>}

      <div className="ce-logistics">
        <div><CalendarIcon/><span><strong>{pretty(event.date,event.start)}</strong><small>Until {event.end} · Dubai time</small></span></div>
        <div><GlobeIcon/><span><strong>{event.venue}</strong><small>{event.area} · Public meeting place</small></span></div>
        <div><PersonIcon/><span><strong>{countConfirmed(event)} of {event.capacity} going · Free</strong><small>{event.joinPolicy==="approval"?"Host approves requests":"Join directly"} · hosted by {event.organizer==="You"?props.memberName||"You":event.organizer}</small></span></div>
      </div>

      {linkedCommunity&&<button className="ce-linked" onClick={()=>openCommunity(linkedCommunity.id)}><GlobeIcon/><span>{linkedCommunity.name}</span><ChevronRightIcon/></button>}
      {event.instructions&&<section className="ce-section"><h2>Where to meet</h2><p className="ce-rules">{event.instructions}</p></section>}

      {eventInvited&&!eventConfirmed&&event.status==="published"&&<div className="ce-invite-actions"><button className="ce-primary" onClick={()=>joinEvent(event)}>Accept & Join</button><button className="ce-outline" onClick={()=>declineEventInvite(event)}>Decline</button></div>}

      {hosted&&event.status==="published"&&event.requests.length>0&&<section className="ce-section ce-requests-inline">
        <div className="ce-section-title"><h2>Waiting for approval</h2><small>{event.requests.length}</small></div>
        {event.requests.map(name=><div className="ce-request" key={name}><button className="ce-person" onClick={()=>onProfile(name)}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Wants to join {event.title}</small></span><ChevronRightIcon/></button><div><button onClick={()=>reviewEvent(name,true)}>Approve</button><button onClick={()=>reviewEvent(name,false)}>Decline</button></div></div>)}
      </section>}

      {eventConfirmed&&event.status==="published"&&<button className="ce-primary" onClick={checkInEvent}><CheckIcon/> Check in at the event</button>}
      {eventConfirmed&&event.status==="live"&&<div className="ce-live-actions"><p><span className="ce-live-dot"/> Event is live · {event.checkedIn.length} checked in</p><button onClick={()=>setNotice("Marked as okay.")}>I'm okay</button><button onClick={()=>announce("You're running late.",{eventId:event.id})}>Running late</button>{hosted&&<button onClick={finishEvent}>End event</button>}</div>}
      {event.status==="completed"&&<p className="ce-info">This event has ended.</p>}
      {event.needsReconfirm?.includes("You")&&<div className="ce-preview-note"><BellIcon/><span>Time or place changed. Confirm you can still make it.</span><button onClick={()=>updateEvent(event.id,{needsReconfirm:event.needsReconfirm?.filter(name=>name!=="You")})}>Confirm</button></div>}

      {event.status==="cancelled"?<div className="ce-preview-note"><CalendarIcon/><span>This event was cancelled.</span></div>:
       hosted?<section className="ce-section"><h2>Guest list & invites</h2><button className="ce-card" onClick={()=>go("event-guests")}><span className="ce-icon"><PersonIcon/></span><span className="ce-card-copy"><strong>People going</strong><small>{event.confirmed.length} confirmed · {event.requests.length} waiting</small></span><ChevronRightIcon/></button><div className="ce-action-pair"><button onClick={()=>{setSelectedNames([]);go("event-invite");}}><PlusIcon/> Invite Yaars</button><button onClick={()=>setSheet("announcement")}><BellIcon/> Update all</button></div></section>:null}

      {!guest&&!eventNeedsReconfirm&&event.status==="published"&&<section className="ce-section">
        <h2>Want company to go with?</h2>
        {eventPlan?<button className="ce-card" onClick={()=>onOpenPlan(eventPlan.id)}><span className="ce-icon"><HeartIcon/></span><span className="ce-card-copy"><strong>Your company plan</strong><small>{eventPlan.title} · {eventPlan.people.length} going</small></span><ChevronRightIcon/></button>:<button className="ce-soft" onClick={()=>onCreatePlan({kind:"event",event})}><HeartIcon/> Find a company</button>}
      </section>}

      {eventConfirmed&&relatedPlans.some(plan=>!plan.joined&&plan.people.length<plan.capacity)&&<section className="ce-section"><h2>Open company plans</h2>{relatedPlans.filter(plan=>!plan.joined&&plan.people.length<plan.capacity).map(plan=><button className="ce-card" key={plan.id} onClick={()=>onOpenPlan(plan.id)}><span className="ce-icon"><HeartIcon/></span><span className="ce-card-copy"><strong>{plan.title}</strong><small>{plan.people.length} of {plan.capacity} going · {pretty(plan.date,plan.time)}</small></span><ChevronRightIcon/></button>)}</section>}

      {!hosted&&eventConfirmed&&event.status==="published"&&<button className="ce-outline" onClick={()=>setSheet("leave-event")}>Leave event</button>}
      {!hosted&&eventRequested&&<button className="ce-outline" onClick={withdrawEvent}>Request sent · Withdraw</button>}
      {!hosted&&!eventConfirmed&&!eventRequested&&event.status==="published"&&event.confirmed.length>=event.capacity&&<div className="ce-preview-note"><PersonIcon/><span>This event is full.</span></div>}
      <button className="ce-text" onClick={()=>setSheet("report")}>Safety & report a concern</button>
      {messageBanner}
    </>,hosted?<button className="ce-menu-button" aria-label="Event options" onClick={()=>setSheet("event-menu")}><DotsHorizontalIcon/></button>:undefined):wrap("Event unavailable",<p className="ce-empty">This event is not available right now.</p>);
  }else if(route==="event-create"){
    const linked=communityId?state.communities.find(item=>item.id===communityId):undefined;
    content=wrap(editing?"Edit free event":"Host a free event",<>
      <div className="ce-intro"><p className="ce-eyebrow">{linked?linked.name.toUpperCase()+" · FREE EVENT":"FREE EVENT"}</p><h1>{editing?"Update event details.":"Host a free event."}</h1><p>Free to attend—set the time, public place, and spots.</p></div>
      {linked&&<div className="ce-context"><GlobeIcon/><span>Inside {linked.name}</span></div>}
      <div className="ce-form">
        <label>Event title<KeyboardInput aria-label="Event title" value={eventDraft.title} maxLength={70} onChange={e=>setEventDraft(old=>({...old,title:e.target.value}))} placeholder="e.g. Saturday Sunset Walk"/></label>
        <label>Activity<select value={eventDraft.category} onChange={e=>setEventDraft(old=>({...old,category:e.target.value}))}>{categories.map(name=><option key={name}>{name}</option>)}</select></label>
        <div className="ce-filter-pair"><label>Date<KeyboardInput aria-label="Event date" type="date" min={day(0)} value={eventDraft.date} onChange={e=>setEventDraft(old=>({...old,date:e.target.value}))}/></label><label>Starts<KeyboardInput aria-label="Event start time" type="time" value={eventDraft.start} onChange={e=>setEventDraft(old=>({...old,start:e.target.value}))}/></label></div>
        <div className="ce-filter-pair"><label>Ends<KeyboardInput aria-label="Event end time" type="time" value={eventDraft.end} onChange={e=>setEventDraft(old=>({...old,end:e.target.value}))}/></label><label>Area<KeyboardInput aria-label="Event area" value={eventDraft.area} onChange={e=>setEventDraft(old=>({...old,area:e.target.value}))}/></label></div>
        <label>Public meeting place<KeyboardInput aria-label="Event venue" value={eventDraft.venue} onChange={e=>setEventDraft(old=>({...old,venue:e.target.value}))} placeholder="Cafe, park, or promenade"/></label>
        <fieldset><legend>Spots available (including you)</legend><div className="ce-filter-row">{[6,10,15,20].map(size=><button key={size} type="button" aria-pressed={eventDraft.capacity===size} onClick={()=>setEventDraft(old=>({...old,capacity:size}))}>{size} spots</button>)}</div><KeyboardInput aria-label="Custom capacity" type="number" min={2} value={eventDraft.capacity} onChange={e=>setEventDraft(old=>({...old,capacity:Number(e.target.value)}))}/></fieldset>
        <fieldset><legend>How do people join?</legend><div className="ce-filter-row"><button type="button" aria-pressed={eventDraft.joinPolicy==="open"} onClick={()=>setEventDraft(old=>({...old,joinPolicy:"open"}))}>Join directly</button><button type="button" aria-pressed={eventDraft.joinPolicy==="approval"} onClick={()=>setEventDraft(old=>({...old,joinPolicy:"approval"}))}>Ask me first</button></div></fieldset>
        <label>Description (optional)<KeyboardTextarea value={eventDraft.description} maxLength={250} rows={2} onChange={e=>setEventDraft(old=>({...old,description:e.target.value}))} placeholder="What to expect"/></label>
        <label>Arrival instructions (optional)<KeyboardTextarea value={eventDraft.instructions} maxLength={200} rows={2} onChange={e=>setEventDraft(old=>({...old,instructions:e.target.value}))} placeholder="Exact entrance or landmark"/></label>
        <p className="ce-subtle">Free event · No tickets or payments.</p>
        {messageBanner}
      </div>
    </>);
  }else if(route==="event-requests"){
    content=event&&event.organizer==="You"?wrap("Event requests",<><div className="ce-intro"><h1>Who is coming along?</h1><p>{event.confirmed.length} of {event.capacity} spots confirmed.</p></div>{event.requests.length?event.requests.map(name=><div className="ce-request" key={name}><button className="ce-person" onClick={()=>onProfile(name)}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Requested to join {event.title}</small></span><ChevronRightIcon/></button><div><button onClick={()=>reviewEvent(name,true)}>Approve</button><button onClick={()=>reviewEvent(name,false)}>Decline</button></div></div>):<p className="ce-empty">All caught up.</p>}{messageBanner}</>):wrap("Requests unavailable",<p className="ce-empty">Only the organizer can review requests.</p>);
  }else if(route==="event-guests"){
    content=event&&event.organizer==="You"?wrap("Guest list",<><div className="ce-intro"><h1>People going</h1><p>{event.confirmed.length} confirmed · {event.requests.length} waiting · {event.capacity} spots</p></div>{event.confirmed.map(name=><button className="ce-person" key={name} onClick={()=>onProfile(name)}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>{event.checkedIn.includes(name)?"Checked in":"Confirmed"}</small></span><ChevronRightIcon/></button>)}{event.requests.length>0&&<button className="ce-soft" onClick={()=>go("event-requests")}>Review {event.requests.length} pending requests</button>}{messageBanner}</>):wrap("Guest list unavailable",<p className="ce-empty">Only the organizer can view the full guest list.</p>);
  }else if(route==="event-invite"){
    const choices=props.connections.filter(name=>!event?.confirmed.includes(name)&&!event?.invitations.includes(name));
    content=event&&event.organizer==="You"?wrap("Invite Yaars",<><div className="ce-intro"><h1>Invite to {event.title}</h1><p>They can choose whether to join.</p></div><label className="ce-search"><MagnifyingGlassIcon/><KeyboardInput aria-label="Find Yaars to invite" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a familiar face"/></label>{choices.filter(name=>name.toLowerCase().includes(query.toLowerCase())).map(name=><button className="ce-person" key={name} aria-pressed={selectedNames.includes(name)} onClick={()=>setSelectedNames(old=>old.includes(name)?old.filter(value=>value!==name):[...old,name])}><img src={photoFor(name)} alt=""/><span><strong>{name}</strong><small>Your Yaar</small></span><span className="ce-select-mark">{selectedNames.includes(name)&&<CheckIcon/>}</span></button>)}{!choices.length&&<p className="ce-empty">All your Yaars are already invited or going.</p>}{messageBanner}</>):wrap("Invitations unavailable",<p className="ce-empty">Only the organizer can invite people.</p>);
  }else content=wrap("Meetvoy",<p className="ce-empty">This screen is unavailable right now.</p>);

  const submitInvites=()=>{
    if(!selectedNames.length){setNotice("Choose at least one person first.");return;}
    if(route==="community-invite"&&community&&member(community)){
      const names=selectedNames.filter(name=>props.connections.includes(name)&&!community.members.includes(name)&&!community.invitations.includes(name));
      if(!names.length){setNotice("Selected Yaars are already here or invited.");return;}
      updateCommunity(community.id,{invitations:[...new Set([...community.invitations,...names])]});announce("Invitations sent!",{communityId:community.id});setSelectedNames([]);go("community");
    }else if(route==="event-invite"&&event&&event.organizer==="You"){
      const names=selectedNames.filter(name=>props.connections.includes(name)&&!event.confirmed.includes(name)&&!event.invitations.includes(name));
      if(!names.length){setNotice("Selected Yaars are already going or invited.");return;}
      updateEvent(event.id,{invitations:[...new Set([...event.invitations,...names])]});announce("Event invitations sent!",{eventId:event.id});setSelectedNames([]);go("event");
    }
  };

  const dockLabel=
    (route==="overview"||route==="communities"||route==="discover-communities")?"+ Create community":
    route==="community-create"?(editing?"Save changes":"Create community"):
    route==="event-create"?(editing?"Save changes":"Publish free event"):
    (route==="community-invite"||route==="event-invite")?"Send invitations":
    (route==="community"&&activeMember)?"+ Host a free event":
    (route==="community"&&!activeMember&&!community?.requests.includes("You")&&!community?.invitations.includes("You"))?(community?.joinPolicy==="approval"?"Ask to join":"Join community"):
    (route==="event"&&joinableEvent&&!eventInvited)?(event?.joinPolicy==="approval"?"Request to join":"Join free event"):"";

  const dockAction=
    (route==="overview"||route==="communities"||route==="discover-communities")?startCommunityCreate:
    route==="community-create"?saveCommunity:
    route==="event-create"?saveEvent:
    (route==="community-invite"||route==="event-invite")?submitInvites:
    (route==="community"&&activeMember)?()=>startEventCreate(community):
    (route==="community"&&!activeMember)?()=>joinCommunity():
    (route==="event")?()=>joinEvent():()=>{};

  const currentMessage=community&&(state.messages[community.id]||[]).find(item=>item.id===messageAction);
  const linkedCommitments=community?state.events.filter(item=>item.communityId===community.id&&item.confirmed.includes("You")&&eventActive(item)):[];
  let sheetContent:React.ReactNode=<p>This option is unavailable right now.</p>;
  if(sheet==="community-identity"&&community)sheetContent=<><p>{community.category} · {community.area}</p><p>{community.description}</p><h3>Community rules</h3><p>{community.rules}</p>{activeMember&&<button onClick={()=>{setSheet("");go("community-members");}}><PersonIcon/> {community.members.length} members</button>}{owner(community)&&<button onClick={()=>{setSheet("");setEditing(true);setCommDraft({name:community.name,category:community.category,area:community.area,description:community.description,rules:community.rules,joinPolicy:community.joinPolicy,audience:community.audience,icon:community.icon||"globe"});go("community-create");}}>Edit community</button>}</>;
  if(sheet==="community-menu"&&community&&activeMember)sheetContent=<><button onClick={()=>setSheet("community-identity")}>Details & rules</button><button onClick={()=>{setSheet("");setSelectedNames([]);go("community-invite");}}>Invite Yaars</button><button onClick={()=>{setSheet("");startCommunityPlan();}}>Create a community plan</button>{canManage(community)&&<button onClick={()=>{setSheet("");go("community-manage");}}>Manage community</button>}<button onClick={()=>{updateCommunity(community.id,{muted:!community.muted});setSheet("");}}>{community.muted?"Unmute updates":"Mute updates"}</button><button onClick={()=>setSheet("report")}>Report a concern</button><button onClick={()=>setSheet("leave-community")}>Leave community</button></>;
  if(sheet==="member"&&community&&activeMember)sheetContent=<><div className="ce-sheet-person"><img src={photoFor(person)} alt=""/><strong>{person}</strong></div><button onClick={()=>{setSheet("");onProfile(person);}}>Open profile</button><button onClick={()=>setSheet("report")}>Report a concern</button>{owner(community)&&person!=="You"&&<><button onClick={()=>{if(community.moderators.includes(person)){updateCommunity(community.id,{moderators:community.moderators.filter(name=>name!==person)});setNotice(person+" is now a regular member.");}else if(community.moderators.length<5){updateCommunity(community.id,{moderators:[...community.moderators,person]});setNotice(person+" is now a moderator.");}setSheet("");}}>{community.moderators.includes(person)?"Remove moderator":"Make moderator"}</button><button onClick={()=>setSheet("remove-member")}>Remove member</button></>}</>;
  if(sheet==="remove-member"&&community&&owner(community))sheetContent=<><h3>Remove {person}?</h3><p>They will lose community access and linked event spots.</p><button onClick={()=>{setState(old=>({...old,communities:old.communities.map(group=>group.id===community.id?{...group,members:group.members.filter(name=>name!==person),moderators:group.moderators.filter(name=>name!==person),removed:[...new Set([...group.removed,person])]}:group),events:old.events.map(item=>item.communityId===community.id?{...item,confirmed:item.confirmed.filter(name=>name!==person),requests:item.requests.filter(name=>name!==person),invitations:item.invitations.filter(name=>name!==person),checkedIn:item.checkedIn.filter(name=>name!==person)}:item)}));setSheet("");announce(person+" was removed.",{communityId:community.id});}}>Remove member</button><button onClick={()=>setSheet("")}>Keep member</button></>;
  if(sheet==="leave-community"&&community)sheetContent=<><h3>Leave {community.name}?</h3><p>You will lose access to community chat and members-only events.</p>{linkedCommitments.length>0&&<p className="ce-impact">You are confirmed for {linkedCommitments.map(item=>item.title).join(", ")}. Those spots will be released.</p>}<button onClick={leaveCommunity}>Leave community</button><button onClick={()=>setSheet("")}>Stay</button></>;
  if(sheet==="owner-leave")sheetContent=<><h3>Organizer required</h3><p>This prototype cannot transfer community ownership yet.</p><button onClick={()=>setSheet("")}>Back</button></>;
  if(sheet==="event-menu"&&event&&event.organizer==="You")sheetContent=<><button onClick={()=>{setSheet("");setEditing(true);setCommunityId(event.communityId||"");setEventDraft({title:event.title,category:event.category,description:event.description,date:event.date,start:event.start,end:event.end,venue:event.venue,area:event.area,capacity:event.capacity,joinPolicy:event.joinPolicy,instructions:event.instructions});go("event-create");}}>Edit or reschedule</button><button onClick={()=>{setSheet("");go("event-requests");}}>Review requests</button><button onClick={()=>{setSheet("");go("event-guests");}}>People going</button><button onClick={()=>setSheet("announcement")}>Send update</button><button onClick={()=>setSheet("cancel-event")}>Cancel event</button></>;
  if(sheet==="leave-event"&&event)sheetContent=<><h3>Leave {event.title}?</h3><p>Your spot will open for someone else.</p><button onClick={leaveEvent}>Leave event</button><button onClick={()=>setSheet("")}>Keep spot</button></>;
  if(sheet==="host-leave")sheetContent=<><h3>You are hosting this event.</h3><p>Cancel the event if you can't host it.</p><button onClick={()=>setSheet("event-menu")}>Manage event</button></>;
  if(sheet==="cancel-event"&&event)sheetContent=<><h3>Cancel {event.title}?</h3><p>Attendees will be notified and linked company plans will be cancelled.</p><button onClick={cancelEvent}>Yes, cancel event</button><button onClick={()=>setSheet("")}>Keep event</button></>;
  if(sheet==="chat-actions"&&community&&activeMember)sheetContent=<><button onClick={()=>{setSheet("");startEventCreate(community);}}><CalendarIcon/> Host a free event</button><button onClick={()=>{setSheet("");startCommunityPlan();}}><PlusIcon/> Create a plan</button><button onClick={()=>setSheet("share")}>Share existing activity</button><button onClick={()=>{setSheet("");setSelectedNames([]);go("community-invite");}}>Invite Yaars</button></>;
  if(sheet==="share"&&community&&activeMember)sheetContent=<><p>Share a plan or free event in chat.</p>{plans.filter(plan=>plan.origin==="mine"&&plan.audience!=="Your Circle"&&!["cancelled","completed"].includes(plan.status)&&(!plan.communityId||plan.communityId===community.id)).map(plan=><button key={plan.id} onClick={()=>{addMessage(community.id,{id:"share-plan-"+Date.now(),from:"You",text:"Shared a plan: "+plan.title,at:new Date().toISOString(),status:"sent",kind:"plan",entityId:plan.id});setSheet("");}}>Plan · {plan.title}</button>)}{state.events.filter(item=>item.organizer==="You"&&current(item)&&(!item.communityId||item.communityId===community.id)).map(item=><button key={item.id} onClick={()=>{addMessage(community.id,{id:"share-event-"+Date.now(),from:"You",text:"Shared a free event: "+item.title,at:new Date().toISOString(),status:"sent",kind:"event",entityId:item.id});setSheet("");}}>Event · {item.title}</button>)}</>;
  if(sheet==="message"&&community&&currentMessage)sheetContent=<><p>{currentMessage.text}</p><button onClick={()=>setSheet("report")}>Report message</button>{canManage(community)&&<><button onClick={()=>{setState(old=>({...old,messages:{...old.messages,[community.id]:old.messages[community.id].map(item=>item.id===currentMessage.id?{...item,pinned:!item.pinned}:item)}}));setSheet("");}}>{currentMessage.pinned?"Unpin message":"Pin message"}</button><button onClick={()=>{setState(old=>({...old,messages:{...old.messages,[community.id]:old.messages[community.id].map(item=>item.id===currentMessage.id?{...item,removed:true}:item)}}));setSheet("");}}>Remove message</button></>}</>;
  if(sheet==="announcement"&&event&&event.organizer==="You")sheetContent=<><p>Send an update to confirmed attendees.</p><KeyboardTextarea aria-label="Event update" value={chatText} onChange={e=>setChatText(e.target.value)} rows={4} maxLength={250} placeholder="What changed?"/><button onClick={()=>{if(!chatText.trim()){setNotice("Write a short update first.");return;}if(safeMessage(chatText)==="held"){setNotice("Remove contact details or links before sending.");return;}announce("Update sent: "+chatText.trim(),{eventId:event.id});setChatText("");setSheet("");}}>Send update</button>{messageBanner}</>;
  if(sheet==="report")sheetContent=<><h3>Report a concern</h3><p>This demo stores a local report only.</p><KeyboardTextarea aria-label="Describe concern" value={reportText} onChange={e=>setReportText(e.target.value)} rows={4}/><button onClick={()=>{if(!reportText.trim()){setNotice("Add a few details first.");return;}setReportText("");setSheet("");setNotice("Your demo report was recorded.");}}>Submit report</button>{messageBanner}</>;
  if(sheet==="activation")sheetContent=<><h3>Complete setup first</h3><p>Verify your identity and set preferences to join or host.</p><button onClick={()=>{setSheet("");onSetup(route,route.startsWith("event")?eventId:communityId);}}>Continue setup</button><button onClick={()=>setSheet("")}>Keep exploring</button></>;
  const sheetTitle=sheet==="community-identity"?community?.name||"Community":sheet==="community-menu"?"Community options":sheet==="member"?person:sheet==="event-menu"?"Event options":sheet==="chat-actions"?"Share in chat":sheet==="message"?"Message options":sheet==="share"?"Share activity":sheet==="announcement"?"Update attendees":sheet==="activation"?"Setup required":sheet==="report"?"Report concern":sheet==="leave-community"?"Leave community":sheet==="leave-event"?"Leave event":sheet==="cancel-event"?"Cancel event":sheet;

  return <div className={"ce-module ce-route-"+route}>{content}
    {screenNode&&dockLabel&&createPortal(<div className="ce-dock" style={{bottom:keyboardInsets.isKeyboardVisible?keyboardInsets.bottomInset+8:undefined}}>{messageBanner}<button onClick={dockAction}>{dockLabel}</button></div>,screenNode)}
    {screenNode&&route==="community"&&community&&activeMember&&createPortal(<button className="cm-chat-fab" aria-label={"Open "+community.name+" chat"+(unread(community.id)>0?", "+unread(community.id)+" unread":"")} onClick={openChat}><ChatBubbleIcon/>{unread(community.id)>0&&<span>{unread(community.id)}</span>}</button>,screenNode)}
    {screenNode&&route==="community-chat"&&activeMember&&createPortal(<div className="ce-composer" style={{bottom:keyboardInsets.isKeyboardVisible?keyboardInsets.bottomInset+8:undefined}}><button aria-label="Community chat actions" onClick={()=>setSheet("chat-actions")}><PlusIcon/></button><KeyboardInput aria-label="Message community" value={chatText} maxLength={500} onChange={e=>setChatText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();sendChat();}}} placeholder="Message community"/><button aria-label="Send community message" disabled={!chatText.trim()} onClick={sendChat}><PaperPlaneIcon/></button></div>,screenNode)}
    <BottomSheet open={Boolean(sheet)} onOpenChange={open=>!open&&setSheet("")} title={sheetTitle} description={sheet==="activation"?"Verification required to participate":sheet==="community-identity"?community?.description:"Meetvoy options"}><div className="ce-sheet">{sheetContent}</div></BottomSheet>
  </div>;
}
