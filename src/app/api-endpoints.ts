export class ApiEndPoints {
    static readonly server_url: any = 'http://localhost:3000';
    static readonly server_auth_url: any = 'http://localhost:3000/auth';
    // static readonly server_url: any = 'http://172.29.57.206:32111/';
    // static readonly server_auth_url: any = 'http://172.29.57.206:32111//auth';
    static readonly workOrderLists: string = ApiEndPoints.server_url + `/api/workorders/getLists`;
    static readonly saveWorkOrderData:string = ApiEndPoints.server_url+ `/api/workorders/create`;
    
    static readonly getProjectData:string = ApiEndPoints.server_url+ `/api/project/getProjects`;
    static readonly getAssignedProjectOfDevelopers:string = ApiEndPoints.server_url+ `/api/project/getDevelopersProjects`;
    static readonly getUniqueProjectData:string = ApiEndPoints.server_url+ `/api/project/getUniqueProject`;
    static readonly postProjectData:string= ApiEndPoints.server_url+ `/api/project/create`;
    static readonly getUsersData:string = ApiEndPoints.server_url+ `/api/users/getUsers`;
    static readonly saveUsersData:string = ApiEndPoints.server_url+ `/api/users/create`;
    static readonly getDevelopersByOrderId:string = ApiEndPoints.server_url+ `/api/users`;
    static readonly getWorkSheetByUser:string = ApiEndPoints.server_url+ `/api/worksheet/getWorkSheet`;

    static readonly uploadWorkSheet:string= ApiEndPoints.server_url+ `/api/worksheet/upload`;
    static readonly viewAssignedUsers:string = ApiEndPoints.server_url+ `/api/project/getAssignedUsers`;
    static readonly getProjectById:string = ApiEndPoints.server_url+ `/api/project/edit`;
    static readonly updateProjectById:string = ApiEndPoints.server_url+ `/api/project/update`;
    static readonly assignProjectToUser:string = ApiEndPoints.server_url+ `/api/project/assignProjectToUser`;
    static readonly assignProjectToManager:string = ApiEndPoints.server_url+ `/api/project/assignProjectToManager`;
    static readonly assignedUsersToManager:string = ApiEndPoints.server_url+ `/api/worksheet/assignedUsers`;
    static readonly getProjectByLoginUser:string = ApiEndPoints.server_url+ `/api/worksheet/getProjectByLoginUser`;
    static readonly approvalStatus:string = ApiEndPoints.server_url+ `/api/worksheet/approvalStatus`;
    static readonly userWorkHours:string = ApiEndPoints.server_url+ `/api/timesheet/hours`;
    static readonly projectWorkHours:string = ApiEndPoints.server_url+ `/api/timesheet/gethours`;
    static readonly MonthlyTimeSheetForUsers: string = ApiEndPoints.server_url+ `/api/timesheet`;
    static readonly MonthlyWorkHours:string = ApiEndPoints.server_url+ `/api/timesheet/gethoursmonthly`;
    static readonly PMSDailyWorkHours:string = ApiEndPoints.server_url+ `/api/pmsdaily`;
    static readonly PMSDailyGetWorkHours:string = ApiEndPoints.server_url+ `/api/pmsdaily/getData`;
    static readonly PMSHours:string = ApiEndPoints.server_url+ `/api/pmsdaily/getHours`;
    static readonly ProjectContractDuration:string = ApiEndPoints.server_url+ `/api/timesheet/project-contract`;
    static readonly ProjectContractData:string = ApiEndPoints.server_url+ `/api/projectcontract/getLists`;
    static readonly createProjectContract:string = ApiEndPoints.server_url+ `/api/projectcontract/create`;
    static readonly getMonthYearWise:string = ApiEndPoints.server_url+ `/api/timesheet/yearwise`;
    static readonly deleteAssignedUser:string = ApiEndPoints.server_url+ `/api/project/user/delete`;
    static readonly deleteProject:string = ApiEndPoints.server_url+ `/api/project/delete`;
    static readonly deleteAssignedReviewer:string = ApiEndPoints.server_url+ `/api/project/reviewer/delete`;
    static readonly workOrderFilteredLists: string = ApiEndPoints.server_url + `/api/workorders/getFilteredLists`;

    static readonly getApprovalStatus:string = ApiEndPoints.server_url+ `/api/approvalFlow/request/`;
    static readonly updateApprovalStatus:string = ApiEndPoints.server_url+ `/api/approvalFlow/approve/`;
    static readonly updateRejectionStatus:string = ApiEndPoints.server_url+ `/api/approvalFlow/reject/`;

    static readonly getProjectCountList:string = ApiEndPoints.server_url+ `/api/dashboard/getProjectCount`;
    static readonly dashboardFilteredLists: string = ApiEndPoints.server_url + `/api/dashboard/getFilteredCount`;
    static readonly getLoggedInProjectList: string = ApiEndPoints.server_url + `/api/project/getLoggedInProjects`;
    static readonly getApprovalNotification: string = ApiEndPoints.server_url + `/api/dashboard/getApprovalNotification`;
    static readonly getTotalHoursofUsers: string = ApiEndPoints.server_url + `/api/dashboard/getTotalHoursofUsers`;
    
    /*****************************************************************/
    static readonly loginCredential: string = ApiEndPoints.server_auth_url+ `/login`;
    static readonly getRoleByEmail: string = ApiEndPoints.server_auth_url+ `/getRoleByEmail`; 
}