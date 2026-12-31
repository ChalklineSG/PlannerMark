// Shared by the survey and its results page.
window.SV={
  COL:'surveyResp', ID:'chalkline39',
  LEVELS:['Early Years','Lower Primary','Middle Primary','Upper Primary','Lower Secondary','Upper Secondary','JC','Other'],
  DEVICES:['Laptop','Tablet / iPad'],
  LESSONS:['1','2 to 3','4 to 6','7 or more'],
  GROUPS:[
    ['Time',['Timer','Race timer','Stopwatch','Clock','Countdown','Exam timer','Timetable','Calendar']],
    ['Class management',['Name picker','Group maker','Presentations','Scoreboard','Quiet critters (noise meter)','Traffic light','Work symbols','Dice','Class lists']],
    ['Writing and media',['Text','Drawing','Stickers','Image','PDF','Video','YouTube / Spotify','Link','Webcam','QR code','Poll','Agenda','To-do list','Word of the day','Sentence starters']],
    ['Games',['Hangman','Tic Tac Toe','Snakes and Ladders','Memory game','Flashcards','Sherlock deduction game']],
    ['The board',['Backgrounds','Layouts (save and load)','Draw on screen','Several screens','Widget themes / dark mode','Help and tips (?)']]],
  GRID:[['find','Finding a widget on the toolbar'],['settings',"Changing a widget's settings ⚙"],['classes','Setting up class lists'],['layouts','Saving and loading layouts'],['questions','Adding your own questions to games'],['bg','Changing the background']],
  GRIDOPT:[['easy','Easy'],['ok','OK'],['hard','Hard'],['none',"Didn't try"]],
  PROBLEMS:[['no','No'],['small','Yes, small ones'],['big','Yes, something stopped me using it']],
  KEEP:['Definitely','Probably','Not sure','Probably not'],
  short:s=>s.replace(' (noise meter)','').replace(' (save and load)','')
};
