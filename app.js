//========================App start state===================================
let PROJECTS = JSON.parse(localStorage.getItem('Projects')) || 
[
    {name:'none', color: '#6d6c6c'},
    {name:'work', color:"#2563EB"},
    {name:'study', color:'#8B5CF6'},
    {name:'personal',  color:'#10B981'},
    {name:'shopping', color:'#F59E0B'},
    {name:'ideas', color:'#EC4899'}
];
let TASKS = JSON.parse(localStorage.getItem('Tasks')) || []; 
//{taskDescription: string, taskProject: string, date:[start date, end dat], id: date per ms, done: (boolian)}
let date;
//========================Helper Functions============================
function createElement(tagName, attributs) {
    tagName = document.createElement(tagName);
    if (attributs == undefined) return tagName;
    for (let [key, value] of Object.entries(attributs)) {
        if(key == 'style'){
            tagName.style[value[0]] = value[1];
        } else if (key == 'textContent') {
            tagName.textContent = value;
        } else {
            tagName.setAttribute(key, value);
        }
    }
    return tagName;
}
function appendChildren(tag, ...children) {
    for (let child of children) {
        tag.appendChild(child);
    }
    return tag;
}
function hide(dom) {
    dom.className = 'close-page';
    setTimeout(() => {
        dom.style.display = 'none';
    }, 300);
}
function show(dom) {
    dom.style.display = 'block';
    dom.className = 'open-page'
}
//========================= Functions ==============================
function createTask(taskDescription, taskProject, date, done = false) {
    let projectColor ;
    for (const {name, color} of PROJECTS) {
        if (taskProject === name) projectColor = color;
    }
    let article; createElement('article', {id: new Date(date[0]).getTime()});
    done ? article = createElement('article', {id: new Date(date[0]).getTime(), class: 'done'}) : 
        article = createElement('article', {id: new Date(date[0]).getTime()}); // add class done if task completed
    //checkbox
    let checkbox;
    done ? checkbox = createElement('input', {type: 'checkbox', style:['accentColor', projectColor], checked:''}) :  
        checkbox = createElement('input', {type: 'checkbox', style:['accentColor', projectColor]});// checked ceckbox if task completed
    //task description
    const task = createElement('p', {textContent: taskDescription});
    // project information
    const project = createElement('span');
    const dot = createElement('div', {style: ['backgroundColor', projectColor]});
    const projectName = createElement('p', {class: 'project', textContent: taskProject});
    appendChildren(project, dot, projectName);

    // show date button
    const button = createElement('button');
    const dateImg = createElement('img', {src: 'picture/date.svg', alt: 'date'});
    const dateText = createElement('p', {textContent: new Date(date[1]).toLocaleDateString('fa-IR', {day: 'numeric', month: 'short'}), class: 'button'});
    appendChildren(button, dateImg, dateText);

    // a menu to delete or edit task
    const moreImg = createElement('img', {src: 'picture/more.svg', alt: 'more'});

    const section = createElement('section');

    appendChildren(section, button, moreImg);

    appendChildren(article, checkbox, task, project, section);
    appendChildren(tasksDiv, article);
}
function createProject(name, color) {
    const project = createElement('li');// add projecst to project menu
    const dot = createElement('div', {style: ['backgroundColor', color]});// a circle behined the name of project
    const projectTitle = createElement('span', {textContent: name, style: ['color', color]});//This span holds the name of project
    const counter = createElement('p', {textContent: countTasksByProject(name)});
    appendChildren(project, dot, projectTitle, counter)
    appendChildren(projectMenu, project);

    // add projecst to Add task division
    const label = createElement('label'); 
    const projectTitleCopy = createElement('span', {textContent: name, style:['color', color]});// a copy of name of project
    const input = (name === 'none') ? createElement('input', {style:['accentColor', color], name:'project', value:name, type:'radio', checked: ''}) :
        createElement('input', {style:['accentColor', color], name:'project', value:name, type:'radio'}); //default is none
    
    appendChildren(label, input, projectTitleCopy);
    appendChildren(addTaskDivChildren[9], label);

    // add projecst to edit task division
    const labelCopy = createElement('label'); 
    const projectTitleCopy2 = createElement('span', {textContent: name, style:['color', color]});// a copy of name of project
    const inputCopy = (name === 'none') ? createElement('input', {style:['accentColor', color], name:'projectCopy', value:name, type:'radio', checked:''}) :
        createElement('input', {style:['accentColor', color], name:'projectCopy', value:name, type:'radio'}) //default is none
    
    appendChildren(labelCopy, inputCopy, projectTitleCopy2);
    appendChildren(editTaskDiv.children[0].children[9], labelCopy);
}
function saveData() {
    localStorage.setItem('Projects', JSON.stringify(PROJECTS));
    localStorage.setItem('Tasks',  JSON.stringify(TASKS));

    updateProjectCounters();
    updateFilteringCounters();
    updateTaskInformationInHTML();
}
function taskChecked(selectedTask) {
    selectedTask.classList.contains('done') ? selectedTask.classList.remove('done') : selectedTask.classList.add('done');
    for(let task of TASKS) {
        if (task.id == selectedTask.id) task.done ?  task.done = false : task.done = true;
    }
    saveData();
}
function showTimeLeft(selectedtask) {
    let id = selectedtask.getAttribute('id');
    for (let task of TASKS) {
        if (new Date(task.date[0]).getTime() == id) {
            let timeLeft = new Date(task.date[1]) - new Date(task.date[0]);
                alert(Math.ceil(timeLeft / (1000 * 60 * 60 * 24)) + ' day(s) left');
        }
    }
}
function countTasksByProject(filter) {
    let counter = 0;
    for (let task of TASKS) {
        task.taskProject === filter ? counter++ : null;
    }
    return counter;
}
function countTaskByStatus(filter) {
    let todayCount = 0;
    let upcomingCount = 0;
    let overdueCount = 0;
    let completedCount = 0;

    const today = new Date(); // date holds the date of current day
    let taskDate; // date of end of task

    if (filter === "all") {
        return TASKS.length;
    }

    for (const task of TASKS) {
        taskDate = new Date(task.date[1]);
        if (task.done) {
            completedCount++;
        }else if (taskDate.getFullYear() <= today.getFullYear() && taskDate.getMonth() <= today.getMonth() && taskDate.getDate() < today.getDate()){
            overdueCount++;
        } else if (taskDate.getFullYear() === today.getFullYear() && taskDate.getMonth() === today.getMonth() && taskDate.getDate() === today.getDate()) {
            todayCount++;
        } else {
            upcomingCount++;
        }
        
    }
    switch (filter) {
        case 'completed':
            return completedCount;
            break;
        case 'today': 
            return todayCount;
            break;
        case 'upcoming': 
            return upcomingCount;
            break;
        case 'overdue':
            return overdueCount;
            break;
        case 'taskLeft':
            return TASKS.length - (completedCount + overdueCount);
    }
}
function updateProjectCounters() {
    let counters = Array.from(projectMenu.querySelectorAll('p'));
    for (let {name} of PROJECTS) {
        for (let counter of counters ){
            if (counter.previousElementSibling.textContent === name) { // it will find project name by their counter 
                counter.textContent = countTasksByProject(name); 
            };
        }
    }
}
function updateFilteringCounters() {
        let counters = Array.from(filterMenu.querySelectorAll('li'));
        for (let counter of counters) {
            let count = countTaskByStatus(counter.dataset.filtername/*upcoming ,today, ...*/); 
            counter.children[2].textContent = count;
        }
}
function filteringTasksByStatus(taskTag,filter,id){ //[a pointer to DOM] [completed and upcoming etc] [a number] 
    let taskStatus;
    
    let task;
    for (task of TASKS) {
        if (task.id == id) break; // find current task in TASKS
    }

    let taskDate = new Date(task.date[1]);
    let today = new Date();

    if (task.done) { // to indicate status of task
        taskStatus = 'completed'; // completed
    }else if (taskDate.getFullYear() <= today.getFullYear() && taskDate.getMonth() <= today.getMonth() && taskDate.getDate() < today.getDate()){
        taskStatus = 'overdue'; // overdue
    } else if (taskDate.getFullYear() === today.getFullYear() && taskDate.getMonth() === today.getMonth() && taskDate.getDate() === today.getDate()) {
        taskStatus = 'today'; // today
    } else {
        taskStatus = 'upcoming';
    }
        
    if (filter === taskStatus) {
        taskTag.style.display = 'grid';
    } else {
        taskTag.style.display = 'none';
    }
}
function filteringTasksByProject(taskTag,filter) {//[a pointer to DOM] [study and work etc] 
    if (taskTag.querySelector('.project').textContent === filter) {
        taskTag.style.display = 'grid';
    } else {
        taskTag.style.display = 'none';
    }
}
function editProject(selected, editedProjectName, editedProjectColor) {
    editTaskDiv.children[0].children[9].innerHTML = '';
    addTaskDivChildren[9].innerHTML = ''; // remove old projects
    let oldProjectName = selected.children[1].textContent;

    for (let project of PROJECTS) {
        if(oldProjectName === project.name) {
            project.name = editedProjectName;
            project.color = editedProjectColor;
        }
    }
    for (let task of TASKS) {
        if (task.taskProject === oldProjectName) {
            task.taskProject = editedProjectName;
        }
    }
    saveData();
    loadTasks();
    loadProjects();
}
function editTask(selectedId, NewTaskDescription, NewTaskProject, NewTaskEndDate) {
    for (let task of TASKS) {
        if (task.id == selectedId) {
            task.taskDescription = NewTaskDescription;
            task.taskProject = NewTaskProject;
            task.date[1] = NewTaskEndDate;
        }
    }
    saveData();
    console.log(TASKS);
    loadTasks();
}
function searchFiltering(tag, filter) {// tag is a task article
    let taskDescription = tag.querySelector('p').textContent.toLowerCase();
    let isThere = false;

    taskDescription.includes(filter) ? isThere = true : null;
    
    return !isThere; //to find evrey task that dosn't includes filter text 
}
//========================initializer============================

function initializePage() {//it will add pojects, tasks etc when the program run
    setDate();
    loadProjects();
    loadTasks();

    updateProjectCounters();
    updateFilteringCounters();
    updateTaskInformationInHTML();
} 
function loadProjects() {
    projectMenu.innerHTML = null;
    for(let {name, color} of PROJECTS) {
        createProject(name, color);
    }
}
function loadTasks() {
    tasksDiv.innerHTML = null;
    for (let {taskDescription, taskProject, date, done} of TASKS) {  
        createTask(taskDescription, taskProject, date, done);
    }
} 
const currentDate = document.getElementById('current-date') // date in top of the page
function setDate() { // it will set date and time
    setInterval(() => {
        date = new Date();
        currentDate.textContent = date.toDateString();
    }, 1000);
}
//=================================================================
//add Task
//start
const addTaskButton = document.getElementById('add-task-button');  // add task button in main page
const addTaskDiv = document.getElementById('add-task-div');
addTaskButton.addEventListener('click', () => {
    show(addTaskDiv);
    addTaskDiv.querySelector('textarea').value = '';
    addTaskDiv.querySelector('input[type="radio"]').checked = true; // it will checked none every time
    addTaskDiv.querySelector('input[type="date"]').valueAsDate = new Date();
}); 

const addTaskButtonInDiv = Array.from(addTaskDiv.children)[0].lastElementChild;// add task button in #add-task-div
const closeImgInTaskDiv = Array.from(addTaskDiv.children)[0].firstElementChild;//close button in #add-task-div
const addTaskDivChild = addTaskDiv.children[0];
const addTaskDivChildren = addTaskDivChild.children;

closeImgInTaskDiv.addEventListener('click', () => { 
    addTaskDiv.className = "close-page";
    setTimeout(() => {
        addTaskDiv.style.display = "none";
    }, 300);

});

const tasksDiv = document.getElementById('tasks');
let selTask; // selected task ti edit or delete
addTaskButtonInDiv.addEventListener('click', () => {
    let taskCreationDate = new Date();
    let taskDescription = addTaskDivChildren[4].value.trim(); // description of task
    let taskProject = addTaskDiv.querySelector('input[name="project"]:checked').value ? 
            addTaskDiv.querySelector('input[name="project"]:checked').value : 'none'; // find project type
    let taskEndDate = new Date(addTaskDiv.querySelector('input[type="date"]').value);

    //========Validation=========

    if (addTaskDiv.querySelector('input[type="date"]').value == '') {
        console.log('Invalid date');
        return;
    } else {
        if (taskEndDate < taskCreationDate - 86400000) {
            console.log('Invalid date');
            return;
        }
    }
    if (taskDescription === '') return;

    
    let projectColor; // find project color
    for (let {name, color} of PROJECTS) {
        if (name === taskProject) {
            projectColor = color;
        }
    }

    TASKS.push({taskDescription, taskProject, date: [taskCreationDate, taskEndDate], id: taskCreationDate.getTime(), done: false});
    createTask(taskDescription, taskProject, [taskCreationDate, taskEndDate]);
    saveData();

    addTaskDiv.className = "close-page";
    setTimeout(() => {
        addTaskDiv.style.display = "none";
    }, 300);
});
const editTaskMenu = document.getElementById('edit-del-div'); // =>
tasksDiv.addEventListener('click', (event) => {
    event.stopPropagation();
    switch(event.target.tagName) {
        case 'INPUT':
            taskChecked(event.target.parentElement);
            break;
        case 'BUTTON':
            showTimeLeft(event.target.closest('article'));
            break;
        case 'IMG':
            if (event.target.alt === 'more') {
                // open menu
                editTaskMenu.style.display = 'block';
                if(event.clientY + event.target.offsetHeight < window.innerHeight - 50){
                    editTaskMenu.style.top = `${event.clientY}px`;
                } else {
                    editTaskMenu.style.top = `${event.clientY - editTaskMenu.offsetHeight}px`;
                }
                editTaskMenu.style.left = `${event.clientX - editTaskMenu.offsetWidth}px`;
                selTask = event.target.closest('article');
            } else {
                    showTimeLeft(event.target.closest('article'));
            }   
            break;
        case "P":
            event.target.className === 'button' ? showTimeLeft(event.target.closest('article')) : null;
            break;
    }
});
// End

//add project =======================================================
//start

const addProjectButton = document.getElementById('add-project');// add project button in main page (it's a div)
const addProjectDiv = document.getElementById('add-project-div');
const addProjectDivChildren = Array.from(addProjectDiv.children[0].children)// addProjectDiv.children[0] is a div that holdes another div
const projectMenu = document.getElementById('project-menu') // second ul in aside;

addProjectButton.addEventListener('click', () => { 
    overlay.style.display = 'none';
    aside.className = 'close-menu';
    openAsideButton.style.transform = 'translateX(0)';
   
    show(addProjectDiv);
    
    addProjectDiv.querySelector('input[type="text"]').value = '';
    addProjectDiv.querySelector('input[type="color"]').value = '#3b82f6';

}); 

const addProjectButtonInDiv = Array.from(addProjectDiv.children)[0].lastElementChild;//add button in #add-project-div
const closeImgInProjectDiv = Array.from(addProjectDiv.children)[0].firstElementChild;//close button in #add-project-div
closeImgInProjectDiv.addEventListener('click', () => { 
    addProjectDiv.className = "close-page";
    setTimeout(() => {
        addProjectDiv.style.display = "none";
    }, 300);

});

addProjectButtonInDiv.addEventListener('click', () => {
    /*name of project*/
    let projectName = addProjectDivChildren[4].value.trim(); //first input
    if(projectName === '') {
        return;
    }
    for(let {name} of PROJECTS) {
        if(projectName === name) {
            console.log('exist');
            return;
        }
    }
    /*color of project */
    let color = addProjectDivChildren[9].value; //second input
    
    PROJECTS.push({name: projectName, color});
    createProject(projectName, color);
    saveData();

    addProjectDiv.className = "close-page";
    setTimeout(() => {
        addProjectDiv.style.display = "none";
    }, 300);

});
//end

//edit or delete project
//start
const editMenu = document.getElementById('edit-div'); // a short menu for edit or delete a project
let selProj; //  selected project to delete or edeit

//events in project menu
// support PCs
projectMenu.addEventListener('mousedown',(event) => {
    event.stopPropagation();
    selProj = event.target;
    timer = setTimeout(() => {
        if (selProj.children[1].textContent === 'none') { // thay can't edit none 
            alert("You can't edit none");
        
            editProjectDiv.className = 'close-page';
            setTimeout(() => {
                editProjectDiv.style.display = "none";
            }, 300);
            return;
        }
        editMenu.style.display = 'block';
        if(event.clientY + event.target.offsetHeight < window.innerHeight - 50){
            editMenu.style.top = `${event.clientY}px`;
        } else {
            editMenu.style.top = `${event.clientY - editMenu.offsetHeight}px`;
        }
        editMenu.style.left = `${event.clientX}px`;
    }, 500);

}); 
projectMenu.addEventListener('mouseup',() => {
    clearTimeout(timer);
});
// support Mobiles 
projectMenu.addEventListener('touchstart',(event) => {
    event.stopPropagation();
    selProj = event.target;
    timer = setTimeout(() => {
        if (selProj.children[1].textContent === 'none') { // thay can't edit none 
            alert("You can't edit none");
        
            editProjectDiv.className = 'close-page';
            setTimeout(() => {
                editProjectDiv.style.display = "none";
            }, 300);
            return;
        }
        editMenu.style.display = 'block';
        if(event.touches[0].clientY + event.target.offsetHeight < window.innerHeight - 50){
            editMenu.style.top = `${event.touches[0].clientY}px`;
        } else {
            editMenu.style.top = `${event.touches[0].clientY - editMenu.offsetHeight}px`;
        }
        editMenu.style.left = `${event.touches[0].clientX}px`;
    }, 500);

}); 
projectMenu.addEventListener('touchend',() => {
    clearTimeout(timer);
});
projectMenu.addEventListener('click', (event) => {
    event.stopPropagation();

    // remove old search input value 
    searchInput.value = '';
    //remove activeFilter class from filter menu
    filterMenu.querySelector('.activeFilter') ? filterMenu.querySelector('.activeFilter').className = '' : null;

    projectMenu.querySelector('.activeFilter') ? projectMenu.querySelector('.activeFilter').className = '' : null;
    let projectLi = event.target.tagName === 'LI' ? event.target : event.target.closest('li');
    projectLi.className = 'activeFilter';

    let filter =  projectLi.querySelector('span').textContent;
    const HTMLTasks = Array.from(tasksDiv.children); // we should update it every time  

    for(let HTMLTask of HTMLTasks) {
        filteringTasksByProject(HTMLTask, filter);
    }
});

//============to close the menus automatically========================
window.addEventListener('scroll', () => {
    editMenu.style.display = 'none';
    editTaskMenu.style.display = 'none';
});
window.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!editTaskMenu.contains(event.target)) { // when you click on edit menu it will not close the tab
        editTaskMenu.style.display = 'none';
    }
    if(!editMenu.contains(event.target)) { // when you click on edit menu it will not close the tab
        editMenu.style.display = 'none';
    }  
});
//=====================Edit menu (projects)==============================
const deleteButton = editMenu.querySelector('button[data-type="delete"]');
const editeButton = editMenu.querySelector('[data-type="edit"]');
const editProjectDiv = document.getElementById('edit-project-div');
deleteButton.addEventListener('click', () => {
    let projectName = selProj.children[1].textContent;
    selProj.remove();
    PROJECTS = PROJECTS.filter(project => project.name !== projectName);
    saveData();
    editMenu.style.display = 'none';
    TASKS.forEach((task) => {
        if(task.taskProject == projectName) task.taskProject = 'none';
    });
    saveData();
    loadTasks();
});
editeButton.addEventListener('click', () => {
    editMenu.style.display = 'none'; // close edit or delete menu
    show(editProjectDiv);
    aside.className = 'close-menu';
    overlay.style.display = 'none';
    //set project information in edit div
    editProjectDiv.querySelector('input[type="text"]').value = selProj.children[1].textContent //Name of project
    editProjectDiv.querySelector('input[type="color"]').value = selProj.children[0].style.backgroundColor//Color of project

});
const closeImgInEditDiv = editProjectDiv.querySelector('img[alt=close]');
const editProjectDivEditBitton = editProjectDiv.querySelector('button');
closeImgInEditDiv.addEventListener('click', () => {
    editProjectDiv.className = 'close-page';
    setTimeout(() => {
        editProjectDiv.style.display = "none";
    }, 300);

});
editProjectDivEditBitton.addEventListener('click', () => {

    let projectName = selProj.children[1].textContent;//selProj is selected project to edit

    let editedProjectName = editProjectDiv.querySelector('input[type="text"]').value;
    let editedProjectColor = editProjectDiv.querySelector('input[type="color"]').value;

    editProject(selProj, editedProjectName, editedProjectColor);

    editProjectDiv.className = 'close-page';
    setTimeout(() => {
        editProjectDiv.style.display = "none";
    }, 300);
});
//=========================Edit menu(tasks)===============================
const editTaskMenuDeleteButton = editTaskMenu.querySelector('button[data-type="delete"]');
const editTaskMenuEditButton = editTaskMenu.querySelector('button[data-type="edit"]');
const editTaskDiv = document.getElementById('edit-task-div');

editTaskMenuDeleteButton.addEventListener('click', () => {
    if(confirm("Are you sure?")){
        TASKS = TASKS.filter(task => task.id != selTask.id);
        saveData();
        selTask.className = 'close-page'; // selected task(article) to delete or edit
        setTimeout(() => selTask.remove(), 300);
        editTaskMenu.style.display = 'none';
    }
});
editTaskMenuEditButton.addEventListener('click', (event) => {
    event.stopPropagation();
    editTaskMenu.style.display = 'none';
    show(editTaskDiv);

    // set task iformation in edit task division
    editTaskDiv.querySelector('textarea').value = selTask.querySelector('p').textContent;// selTask is selected task to delete or edit
    editTaskDiv.querySelector(`input[type="radio"][value= "${selTask.querySelector('.project').textContent}"]`).checked = true;

    const taskId = selTask.id;
    let taskEndDate;
    for(const task of TASKS) {
        if (task.id == taskId) taskEndDate = new Date(task.date[1]);
    }
    const inputDate = taskEndDate.toISOString().split('T')[0];
    editTaskDiv.querySelector('input[type="date"]').value = inputDate;
});
editTaskDiv.querySelector('img[alt="close"]').addEventListener('click', () => { //close img in edit-task-menu
    hide(editTaskDiv);
    openAsideButton.style.transform = 'translateX(0)'
});
editTaskDiv.querySelector('button').addEventListener('click', () => { // Edit task button in edit-task-menu
    openAsideButton.style.display = 'block';

    let taskId = selTask.id; //Id of selected task to edit
    let NewTaskDescription = editTaskDiv.querySelector('textarea').value;
    let NewTaskProject = editTaskDiv.querySelector('input[type="radio"]:checked').value;
    let NewTaskEndDate = new Date(editTaskDiv.querySelector('input[type="date"]').value);

    editTask(taskId, NewTaskDescription, NewTaskProject, NewTaskEndDate);

    hide(editTaskDiv);
});
//============================filterimg menu===============================
const filterMenu = document.getElementById('filter-menu');
filterMenu.addEventListener('click', (event) => {
    event.stopPropagation();
    
    //remove old search input value
    searchInput.value = '';

    //remove activeFilter class from the project list 
    projectMenu.querySelector('.activeFilter') ? projectMenu.querySelector('.activeFilter').className = '' : null;

    filterMenu.querySelector('.activeFilter') ? filterMenu.querySelector('.activeFilter').className = '' : null;
    let projectLi = event.target.tagName === 'LI' ? event.target : event.target.closest('li');
    projectLi.className = 'activeFilter'

    const HTMLTasks = Array.from(tasksDiv.children); // we should update it every time  

    let selectedFilter = event.target.tagName == 'LI' ? event.target : event.target.closest('li'); //so we will always select li 

    let filterName = selectedFilter.dataset.filtername;

    if(filterName === 'all'){
        for (const HTMLTask of HTMLTasks) {
            HTMLTask.style.display = 'grid';
        }
    } else {
        for (const HTMLTask of HTMLTasks) {
            filteringTasksByStatus(HTMLTask, filterName, HTMLTask.id)
        }
    }

});
//===================Tasks information in main=============================
const tasksInformationList = document.getElementById('tasks-information').children[0];

const tasksInformation = Array.from(tasksInformationList.children);
function updateTaskInformationInHTML() { // it will chang imformaion above the tasks part
    for(const info of tasksInformation){
        let filter = info.dataset.filtername;
        let count = countTaskByStatus(filter);
        info.children[1].textContent = count;
    }
}
//=============================== Search =====================================
const searchInput = document.querySelector('input[type="search"]');

let searchTimer;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        let HTMLTasks = Array.from(tasksDiv.querySelectorAll('article'));
        let filter = searchInput.value.toLowerCase();
       
        HTMLTasks.forEach(HTMLTask => HTMLTask.style.display = 'grid'); // to show again all articles

        //remove activeFilter class from filtering menus
        filterMenu.querySelector('.activeFilter') ? filterMenu.querySelector('.activeFilter').className = '' : null;
        console.log( projectMenu.querySelector('.activeFilter'));
        projectMenu.querySelector('.activeFilter') ? projectMenu.querySelector('.activeFilter').className = '' : null;

        //======validation=======
        if (filter === '') return;

        // searchFiltering will find every task that doesn't includes filter text
        let HTMLTasksFiltered = HTMLTasks.filter(HTMLTask => searchFiltering(HTMLTask, filter));

        HTMLTasksFiltered.forEach(HTMLTaskFiltered => HTMLTaskFiltered.style.display = 'none');
        console.log(HTMLTasksFiltered);
    }, 500);
});
initializePage();

//========================Reset Button========================
const resetButton = document.getElementById('reset-program');
resetButton.addEventListener('click', () => {
    if (confirm('Are you sure?')){
        localStorage.removeItem('Tasks');
        localStorage.removeItem('Projects');

        location.reload();
    }
});
//=======================open aside button=======================
const openAsideButton = document.getElementById('open-menu');
const aside = document.querySelector('aside'); 
const overlay = document.getElementById('overlay');

openAsideButton.addEventListener('click', (event) => {
    event.stopPropagation();
    openAsideButton.style.display = 'none';
    aside.className = 'open-menu';
    overlay.style.display = 'block';
});
overlay.addEventListener('click', () => {
    overlay.style.display = 'none';
    aside.className = 'close-menu';
    openAsideButton.style.transform = 'translateX(0)';

});