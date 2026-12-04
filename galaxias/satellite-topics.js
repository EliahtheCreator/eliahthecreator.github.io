export const internshipTopics=[
  {title:'ISpark',subtitle:'',name:'ISpark',radius:.074,color:0xec398d,note:"I'm here now！",hoverLabel:"ISpark AI · HRBP\n2026.09-Present"},
  {title:'Tripo',subtitle:'',name:'Tripo',radius:.058,color:0xffffff,surface:'tripo',hoverLabel:'VAST AI · HR Intern\n2026.07-2026.09'},
  {title:'Kling',subtitle:'',name:'Kling',radius:.090,color:0xff8a30,ring:true,hoverLabel:'Kling AI · HR Intern\n2026.03-2026.07'},
  {title:'No Tiltle',subtitle:'',name:'No Tiltle',radius:.042,color:0xc52d37,hoverLabel:'Gaotu · Operations Intern\n2025.06-2025.08'}
];
export const explorationTopics=[
    {title:'Artificial',subtitle:'Agent应用探索',name:'Artificial',radius:.043},
    {title:'Methodology',subtitle:'招聘方法论沉淀',name:'Methodology',radius:.035}
  ];
export const lifeTopics=[
    { title: 'Drawing', subtitle: '绘画', name: 'Bragi-1A' },
    { title: 'Travel', subtitle: '旅行', name: 'Hermóðr-1A' },
    { title: 'Thinking', subtitle: '思考', name: 'Huginn-1A' }
  ];

export const keywordTopics=[
  ['Passionate Learner','热爱学习'],['Task-oriented','任务导向'],
  ['Ever-thinking','持续思考'],['Self-driven','独立自主']
].map(([name,subtitle],i)=>({name,title:name,subtitle,radius:.04+i*.004}));
