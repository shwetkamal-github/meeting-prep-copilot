export const SCEN = {
northwind:{
  label:"Northwind Logistics", tag:"Mid-market · rich history",
  meeting:{title:"Northwind × CloudSecure — demo and pricing", when:"Tomorrow, 11:00–11:45 AM", rep:"Priya Nair (AE, CloudSecure)", type:"Demo + pricing"},
  deal:{stage:"Evaluation",value:"$48,000 ARR",age:"41 days",close:"Jan 31, 2027",prob:"61%",probPrev:"42%"},
  attendees:[{name:"Rahul Menon",title:"VP Engineering"},{name:"Meera Iyer",title:"CFO"},{name:"Arjun Rao",title:"IT & Security Manager"}],
  sources:{
    paperflite:[
      ["P1","Nov 26, 9:40 PM","Meera Iyer opened “CloudSecure Pricing & Packaging.pdf” in the Northwind Deal Room. 3rd open in 24 hours, 6m 10s total, 4m 02s on page 6 (ROI table)."],
      ["P2","Nov 24","Rahul Menon forwarded “Logistics Breach Case Study” to Arjun Rao (internal share)."],
      ["P3","Nov 25","Arjun Rao opened the case study for 2m 15s and stopped at page 3 (integration architecture)."],
      ["P4","Nov 10","“CloudSecure Platform Overview” deck shared with all three contacts. 0 opens."],
      ["P5","Nov 10 → Nov 26","Deal Insights AI Probability rose from 42% to 61%."],
      ["P6","Due Nov 20","Mutual action plan step “Security review with IT” is not started."],
      ["P7","Nov 22","Rahul in Deal Room chat: “Can we get SSO setup docs before the demo?”"]
    ],
    crm:[
      ["C1","Nov 18","Call note: Rahul confirmed Q1 budget. Must sign by Jan 31 to use this fiscal year's budget."],
      ["C2","Nov 21","Contacts: Rahul Menon, VP Engineering (champion). Meera Iyer, CFO (added Nov 21). Arjun Rao, IT & Security Manager."],
      ["C3","Nov 18","Competitor field set to Zscaler."]
    ],
    conversations:[
      ["V1","Nov 18 call","Arjun: “Our SIEM is Splunk. If logs don't stream natively, that's a dealbreaker for my team.”"],
      ["V2","Nov 18 call","Priya: “I'll send the SSO setup documentation by Friday.” No matching sent email found since."],
      ["V3","Nov 19 email","Rahul: “Meera joins as CFO next week. She'll want to see payback before anything goes to signing.”"],
      ["V4","Nov 18 call","Rahul: they're also looking at Zscaler because the parent company uses it."]
    ],
    external:[
      ["E1","Nov 12","News: Northwind Logistics raises $35M Series B."],
      ["E2","Nov 6","Meera Iyer on LinkedIn: started as CFO at Northwind, previously Finance Director at a 3PL. Recent post about cost discipline in a growth year."],
      ["E3","—","Arjun Rao: no LinkedIn profile found."],
      ["E4","Nov 20","G2 review of Zscaler mentions heavy deployment effort for mid-market teams."],
      ["E5","Nov 15","Industry news: ransomware attack on a European freight forwarder."],
      ["E6","Nov 21","Northwind's website: launched a new customer shipment-tracking portal used by 200+ shippers, now handling customer data."]
    ]
  }
},
helio:{
  label:"Helio Retail", tag:"First meeting · no history",
  meeting:{title:"Helio Retail — intro call", when:"Tomorrow, 3:00–3:30 PM", rep:"Priya Nair (AE, CloudSecure)", type:"Discovery"},
  deal:{stage:"Lead (no opportunity yet)",value:"—",age:"3 days",close:"—",prob:"—",probPrev:""},
  attendees:[{name:"Dana Kapoor",title:"Head of IT"},{name:"Sam Ortiz",title:"Unknown (email only)"}],
  sources:{
    paperflite:[
      ["P1","Nov 24","Dana Kapoor downloaded “PCI DSS 4.0 for Retail: What Changes” from the CloudSecure content hub link on the website. 9m reading time."],
      ["P2","Nov 25","Dana returned and viewed “Retail Store Network Security Checklist” for 3m 40s, then shared it with sam.ortiz@helioretail.com."],
      ["P3","Nov 25","Sam Ortiz opened the checklist for 40s."]
    ],
    crm:[["C1","Nov 24","Inbound lead from website. Meeting booked via scheduling link. No opportunity, no notes."]],
    conversations:[["V1","Nov 24 email","Dana (booking form): “Looking at options before our POS refresh next year.”"]],
    external:[
      ["E1","Oct 30","News: Helio Retail announces 40 new stores across the Midwest in 2027."],
      ["E2","Nov 18","Dana Kapoor on LinkedIn: post about retiring a legacy POS system; 4 years at Helio."],
      ["E3","—","Sam Ortiz: no LinkedIn profile found; title unknown."],
      ["E4","—","PCI DSS 4.0 future-dated requirements became mandatory in March 2025."]
    ]
  }
},
brewlab:{
  label:"Brewlab Coffee Co.", tag:"SMB · single decision-maker",
  meeting:{title:"Brewlab — proposal review", when:"Today, 4:30–4:50 PM", rep:"Priya Nair (AE, CloudSecure)", type:"Proposal review"},
  deal:{stage:"Proposal",value:"$6,000 ARR",age:"12 days",close:"Dec 15, 2026",prob:"70%",probPrev:"55%"},
  attendees:[{name:"Tom Becker",title:"Founder & CEO"}],
  sources:{
    paperflite:[
      ["P1","Nov 26","Tom opened “Brewlab Proposal.pdf” twice, 3m total, most time on the pricing page."],
      ["P2","Nov 26","Tom skipped the “Compliance Overview” page entirely."]
    ],
    crm:[["C1","Nov 15","40 employees, 2 locations. Tom is sole decision-maker."]],
    conversations:[["V1","Nov 25 email","Tom: “Is there a monthly option? Annual upfront is tough right now.”"]],
    external:[["E1","Nov 20","Local news: Brewlab opening a second roastery in January."]]
  }
},
meridian:{
  label:"Meridian Bank", tag:"Enterprise · conflicting signals",
  meeting:{title:"Meridian Bank — commercial terms", when:"Mon, 10:00–11:00 AM", rep:"Priya Nair (AE, CloudSecure)", type:"Negotiation"},
  deal:{stage:"Negotiation",value:"$310,000 ARR",age:"118 days",close:"Dec 31, 2026",prob:"74%",probPrev:"77%"},
  attendees:[{name:"Ana Duarte",title:"Head of Digital Channels"},{name:"Victor Lim",title:"CISO"},{name:"Lisa Grant",title:"Procurement Lead"}],
  sources:{
    paperflite:[
      ["P1","Last 14 days","Ana Duarte: 23 content views across the Deal Room, shared the ROI deck with 4 colleagues."],
      ["P2","Nov 24–26","Victor Lim viewed “CloudSecure vs Zscaler” comparison 3 times; spent 5m on the data residency section. Never opened the security whitepaper."],
      ["P3","Nov 25","Lisa Grant downloaded the MSA and uploaded a redlined version to the Deal Room."],
      ["P4","—","Deal Insights AI Probability 77% → 74%. Score driven mostly by Ana's activity."]
    ],
    crm:[
      ["C1","Nov 20","Note: Ana says board approval is “a formality.”"],
      ["C2","Nov 25","Lisa's redlines: liability cap, data residency clause, 60-day payment terms."]
    ],
    conversations:[
      ["V1","Nov 21 call","Victor: “I'm not convinced on data residency. Our regulator expects EU-only processing.”"],
      ["V2","Nov 21 call","Ana: “Victor will come around, the business case is too strong.”"]
    ],
    external:[
      ["E1","Nov 19","News: Meridian Bank appoints a new CIO, starting January."],
      ["E2","Nov 10","EU regulator issues guidance on cloud outsourcing for banks."]
    ]
  }
}
};
