import {Component, OnInit, OnDestroy} from '@angular/core';
import {NbThemeService} from '@nebular/theme';
import {takeWhile} from 'rxjs/operators';
import {SolarData} from '../../@core/data/solar';
import Swal from 'sweetalert2';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {ApiService} from '../../services/shared-services/api.service';
import {ProjectService} from '../../services/module-based-services/project.service';
import {API_URLS} from '../../constants/api-urls';
import {AuthenticationService} from '../../authentication/authentication.service';
import {Router} from '@angular/router';
import {HttpParams} from '@angular/common/http';
import {EmployeeService} from '../../services/module-based-services/employee.service';

interface CardSettings {
  title: string;
  iconClass: string;
  type: string;
}

@Component({
  selector: 'ngx-dashboard',
  styleUrls: ['./dashboard.component.scss'],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnDestroy, OnInit {
  isMale: boolean = true;
  user: any;
  serviceUrl: String;
  private alive = true;
  casualLeave = 0;
  casualLeaveSpend = 0;
  gender: string;
  sickLeave = 0;
  sickLeaveSpend = 0;
  earnedLeave = 0;
  earnedLeaveSpend = 0;
  maternalLeave = 0;
  paternalLeave = 0;
  matrimonialLeave = 0;
  maternalLeaveSpend = 0;
  paternalLeaveSpend = 0;
  matrimonialLeaveSpend = 0;
  alternativeLeave = 0;
  alternativeLeaveSpend = 0;
  countEmployee = 0;
  countProject = 0;
  totalPresent = 0;
  totalOnLeave = 0;
  totalAbsent = 0;

  solarValue: number;
  userRole: string = '';
  lightCard: CardSettings = {
    title: 'Light',
    iconClass: 'nb-lightbulb',
    type: 'primary',
  };
  rollerShadesCard: CardSettings = {
    title: 'Roller Shades',
    iconClass: 'nb-roller-shades',
    type: 'success',
  };
  wirelessAudioCard: CardSettings = {
    title: 'Wireless Audio',
    iconClass: 'nb-audio',
    type: 'info',
  };
  coffeeMakerCard: CardSettings = {
    title: 'Coffee Maker',
    iconClass: 'nb-coffee-maker',
    type: 'warning',
  };

  statusCards: string;

  commonStatusCardsSet: CardSettings[] = [
    this.lightCard,
    this.rollerShadesCard,
    this.wirelessAudioCard,
    this.coffeeMakerCard,
  ];

  statusCardsByThemes: {
    default: CardSettings[];
    cosmic: CardSettings[];
    corporate: CardSettings[];
    dark: CardSettings[];
  } = {
    default: this.commonStatusCardsSet,
    cosmic: this.commonStatusCardsSet,
    corporate: [
      {
        ...this.lightCard,
        type: 'warning',
      },
      {
        ...this.rollerShadesCard,
        type: 'primary',
      },
      {
        ...this.wirelessAudioCard,
        type: 'danger',
      },
      {
        ...this.coffeeMakerCard,
        type: 'info',
      },
    ],
    dark: this.commonStatusCardsSet,
  };

  constructor(private themeService: NbThemeService,
              private solarService: SolarData,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private projectService: ProjectService,
              private authService: AuthenticationService,
              private router: Router) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
    this.user = this.authService.getUser();
    this.userRole = this.authService.getRole();
    this.themeService.getJsTheme()
      .pipe(takeWhile(() => this.alive))
      .subscribe(theme => {
        this.statusCards = this.statusCardsByThemes[theme.name];
      });

    this.solarService.getSolarData()
      .pipe(takeWhile(() => this.alive))
      .subscribe((data) => {
        this.solarValue = data;
      });
  }

  ngOnInit(): void {
    // if (this.userRole !== 'ADMIN' && this.userRole !== 'SUPER_ADMIN') {
    //   this.router.navigate(['/pages/profile']);
    // }
    Swal.close();
    this.getUsers();
    this.getLeaveBalanceByEmployeeId(this.user.id);
    this.getLeaveBalanceAndSpend(this.user.id);
    // this.getProjectList();
  }

  ngOnDestroy() {
    this.alive = false;
  }

  getUsers() {
    this.apiService.get(this.serviceUrl + '/employee-count').subscribe(
      (x) => {
        this.countEmployee = x.replyMessage;
        this.getDailyAttendanceData();
      },
      (error) => {
      },
    );
  }

  getProjectList() {
    this.projectService.getProjectList().subscribe(value => {
      this.countProject = value.extraInfo;
    });
  }

  getDailyAttendanceData() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_PRESENT).subscribe(
      (res) => {
        this.totalPresent = res.replyMessage;
        this.getDailyLeaveData();
        Swal.close();
      });
  }

  getDailyLeaveData() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_LEAVE).subscribe(
      (res) => {
        if (res.success) {
          this.totalOnLeave = +res.replyMessage;
          const total = this.totalPresent + this.totalOnLeave;
          this.totalAbsent = this.countEmployee - total;
        }
      });
  }

  getLeaveBalanceAndSpend(employeeId) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    this.apiService.get(this.serviceUrl + '/employee-application-count', params).subscribe(
      (res) => {
        this.alternativeLeaveSpend = res.replyMessage?.alternativeLeave == null
          ? 0 : res.replyMessage?.alternativeLeave;
        this.earnedLeaveSpend = res.replyMessage?.earnedLeave == null ? 0 : res.replyMessage?.earnedLeave;
        this.casualLeaveSpend = res.replyMessage?.casualLeave == null ? 0 : res.replyMessage?.casualLeave;
        this.sickLeaveSpend = res.replyMessage?.sickLeave == null ? 0 : res.replyMessage?.sickLeave;
        this.maternalLeaveSpend = res.replyMessage?.maternalLeave == null ? 0 : res.replyMessage?.maternalLeave;
        this.paternalLeaveSpend = res.replyMessage?.paternalLeave == null ? 0 : res.replyMessage?.paternalLeave;
        this.matrimonialLeaveSpend = res.replyMessage?.matrimonialLeave == null
          ? 0 : res.replyMessage?.matrimonialLeave;
      });
  }

  getLeaveBalanceByEmployeeId(employeeId) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    this.apiService.get(this.serviceUrl + '/leave-balance-by-emp-id', params).subscribe(
      (res) => {
        this.casualLeave = res.casualLeave,
          this.sickLeave = res.sickLeave,
          this.earnedLeave = res.earnedLeave,
          this.maternalLeave = res.maternalLeave,
          this.paternalLeave = res.paternalLeave,
          this.matrimonialLeave = res.matrimonialLeave,
          this.alternativeLeave = res.alternativeLeave;
        this.gender = res.gender;
        this.isMale = res.gender === 'Male' ? true : false;
      },
      (error) => {
        console.log(error);
      },
    );
  }
}
