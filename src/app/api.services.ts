import { APP_BOOTSTRAP_LISTENER, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { ApiEndPoints } from './api-endpoints';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

    constructor(private http: HttpClient){}

    getWorkOrderDetails(): Observable<any> {
      return this.http.get<any>(ApiEndPoints.workOrderLists);
    }
    postWorkOrderData(data:any): Observable<any>{
      return this.http.post<any>(ApiEndPoints.saveWorkOrderData,data);
    }
    getProjectData(): Observable<any>{
      return this.http.get<any>(ApiEndPoints.getProjectData);
    }

    getProjectListData(loginId:any): Observable<any>{
      console.log('LoginId++++++++++++++',loginId);
      return this.http.get<any>(`${ApiEndPoints.getProjectData}?loginId=${loginId}`);
    }

    getAssignedProjectOfDevelopers(userId: any): Observable<any>{
      console.log('userIdsss------',userId);
      return this.http.get<any>(`${ApiEndPoints.getAssignedProjectOfDevelopers}/${userId}`);
    }

    getUniqueProjectData(): Observable<any>{
      return this.http.get<any>(ApiEndPoints.getUniqueProjectData);
    }

    postProjectData(data: any): Observable<any>{
      return this.http.post<any>(ApiEndPoints.postProjectData, data);
    }

    getUsersData(): Observable<any>{
      return this.http.get<any>(ApiEndPoints.getUsersData);
    }
    postUserData(data:any): Observable<any>{
      return this.http.post<any>(ApiEndPoints.saveUsersData,data);
    }

    getDevelopersByWorkOrder(Id: any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.getDevelopersByOrderId}/${Id}`);
    }

    getWorkListByUser(): Observable<any>{
      return this.http.get<any>(ApiEndPoints.getWorkSheetByUser);
    }

    getWorkListAssignedUser(userId: any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.getWorkSheetByUser}/${userId}`);
    }
    
    downloadWorkSheet(fileName: string): Observable<any> {
      return this.http.get(
        ApiEndPoints.server_url + '/public/uploads/' + fileName, 
        { responseType: 'blob' as 'json' }
      );
    }

    uploadWorkSheet(uId:any,projectId: any,file: File): Observable<any> {
      const formData = new FormData();
      formData.append('file', file, file.name); 
      formData.append('user_id', uId);
      formData.append('project_id', projectId);
      return this.http.post<any>(ApiEndPoints.uploadWorkSheet, formData, {
        responseType: 'json'  
      });
    }

    viewAssignedUserWithProject(projectId:any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.viewAssignedUsers}/${projectId}`);
    }

    getProjectById(Id:any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.getProjectById}/${Id}`);
    }
    updateProject(projectId:any,data: any): Observable<any>{
      return this.http.post<any>(`${ApiEndPoints.updateProjectById}/${projectId}`,data);
    }

    assignProjectToUser(data:any): Observable<any>{
       return this.http.post<any>(`${ApiEndPoints.assignProjectToUser}`,data);
    }

    assignProjectToManager(data:any): Observable<any>{
      console.log('data++++++++++++++', data);
       return this.http.post<any>(`${ApiEndPoints.assignProjectToManager}`,data);
    }

    assignedUsersToManager(email:any): Observable<any>{
       return this.http.get<any>(`${ApiEndPoints.assignedUsersToManager}/${email}`);
    }

    getProjectByLoginUser(userId:any): Observable<any>{
       return this.http.get<any>(`${ApiEndPoints.getProjectByLoginUser}/${userId}`);
    }

    approvalStatus(userId: any, data:any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.approvalStatus}/${userId}`,data);
    }

    userWorkHours(data:any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.userWorkHours}`,data);
    }
    getProjectWorkHours(projectId:any,month: any, year: any): Observable<any>{
        return this.http.get<any>(`${ApiEndPoints.projectWorkHours}/${projectId}/${month}/${year}`);
    }
    
    setMonthlyTimeSheetForUsers(projectId:any,data:any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.MonthlyTimeSheetForUsers}/${projectId}/monthly`,data);
    }
    
    getWorkHoursMonthlyForUsers(projectId:any,userId:any,year: any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.MonthlyWorkHours}/${projectId}/${userId}/${year}`);
    }
    
    setPMSdailyForUsers(projectId:any,month:any,userId:any,data: any): Observable<any>{
      return this.http.post<any>(`${ApiEndPoints.PMSDailyWorkHours}/${projectId}/${month}/${userId}`,data);
    }

    getPMSdailyForUsers(projectId:any,month:any,userId:any,financialYear: string): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.PMSDailyGetWorkHours}/${projectId}/${month}/${userId}/${financialYear}`);
    }

    getHoursForPMS(projectId:any,month: any, year: any): Observable<any>{
        return this.http.get<any>(`${ApiEndPoints.PMSHours}/${projectId}/${month}/${year}`);
    }

    getProjectContractDuration(projectId:any, data: any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.ProjectContractDuration}/${projectId}`,data);
    }

    getProjectContractData(projectId:any): Observable<any>{
        return this.http.get<any>(`${ApiEndPoints.ProjectContractData}/${projectId}`);
    }

    createProjectContract(data:any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.createProjectContract}`,data);
    }
    
    getMonthYearWise(projectId: any,data:any): Observable<any>{
        return this.http.post<any>(`${ApiEndPoints.getMonthYearWise}/${projectId}`,data);
    }

    deleteAssignedUser(userId: any, projectId:any): Observable<any>{
      console.log('uuuuuu-----',userId);
      return this.http.get<any>(`${ApiEndPoints.deleteAssignedUser}/${userId}/${projectId}`);
    }

    deleteProject(projectId: any ): Observable<any>{
      console.log('uuuuuu-----',projectId);
      return this.http.get<any>(`${ApiEndPoints.deleteProject}/${projectId}`);
    }

    deleteAssignedReviewer(userId: any, projectId: any): Observable<any>{
      console.log('uuuuuu-----',userId);
      return this.http.get<any>(`${ApiEndPoints.deleteAssignedReviewer}/${userId}/${projectId}`);
    }

    // getWorkOrderFilteredDetails(year: any, month: any, projectName: any): Observable<any> {
    //   return this.http.get<any>(ApiEndPoints.workOrderFilteredLists);
    // }

    getWorkOrderFilteredDetails(
        year?: any,
        month?: any,
        projectName?: any
      ): Observable<any> {

      let params: any = {};

      if (year) params.financialYear = year;
      if (month) params.month = month;
      if (projectName) params.projectName = projectName;

      return this.http.get<any>(
        ApiEndPoints.workOrderFilteredLists,
        { params }
      );
    }

    getApprovalStatus(data:any): Observable<any>{
      return this.http.post<any>(`${ApiEndPoints.getApprovalStatus}`,data);
    }

    updateApprovalStatus(data: any): Observable<any>{
      return this.http.post<any>(`${ApiEndPoints.updateApprovalStatus}`,data);
    }

    updateRejectionStatus(data: any): Observable<any>{
     return this.http.post<any>(`${ApiEndPoints.updateRejectionStatus}`,data);
    }

    getProjectCountList(loginId:any,currentYear:any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.getProjectCountList}?loginId=${loginId}&financialYear=${currentYear}`);
    }

    // getDashboardProjectCountData(
    //     year?: any,
    //     month?: any,
    //     projectName?: any
    //   ): Observable<any> {

    //   let params: any = {};

    //   if (year) params.financialYear = year;
    //   if (month) params.month = month;
    //   if (projectName) params.projectName = projectName;

    //   return this.http.get<any>(
    //     ApiEndPoints.dashboardFilteredLists,
    //     { params }
    //   );
    // }

    getDashboardProjectCountData(
      loginId: number,
      year?: string,
      month?: string,
      projectName?: string
    ): Observable<any> {

      let params: any = {
        loginId: loginId
      };

     
      params.financialYear = year && year !== '' ? year : '2026';

      if (month && month !== '') {
        params.month = month;
      }

      if (projectName && projectName.trim() !== '') {
        params.projectName = projectName;
      }

      return this.http.get<any>(
        ApiEndPoints.dashboardFilteredLists,
        { params }
      );
    }

    getLoggedInProjectList(loginId:any,currentYear:any,roles:any): Observable<any>{
      return this.http.get<any>(`${ApiEndPoints.getLoggedInProjectList}?loginId=${loginId}&financialYear=${currentYear}&role=${roles}`);
    }

    getApprovalNotification(
      loginId: number,
      year?: string,
      month?: string,
      projectName?: string
    ): Observable<any> {

      let params: any = {
        loginId: loginId
      };

      params.financialYear = year && year !== '' ? year : '2026';

      if (month && month !== '') {
        params.month = month;
      }

      if (projectName && projectName.trim() !== '') {
        params.projectName = projectName;
      }

      return this.http.get<any>(
        ApiEndPoints.getApprovalNotification,
        { params }
      );
      
    }

    getTotalHoursofUsers(
      loginId: number,
      year?: string,
      month?: string,
      projectName?: string
    ): Observable<any> {

      let params: any = {
        loginId: loginId
      };

      params.financialYear = year && year !== '' ? year : '2026';

      if (month && month !== '') {
        params.month = month;
      }

      if (projectName && projectName.trim() !== '') {
        params.projectName = projectName;
      }
        console.log('params+++++', params);
      return this.http.get<any>(
      
        ApiEndPoints.getTotalHoursofUsers,
        { params }
      );
     
    }
}
