export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const KIOSK_TOKEN =
  process.env.NEXT_PUBLIC_KIOSK_TOKEN || "mms-kiosk-local-token";

export class ApiRequestError extends Error {
  status?: number;
  error?: string;
  validationErrors?: Record<string, string>;

  constructor(data: ApiError) {
    super(data.message || "Request failed");
    this.name = "ApiRequestError";
    this.status = data.status;
    this.error = data.error;
    this.validationErrors = data.validationErrors;
  }
}

/** Format a Date as local YYYY-MM-DDTHH:mm:ss (no trailing Z) for Spring LocalDateTime */
export function formatLocalDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** Format a Date as local YYYY-MM-DD */
export function formatLocalDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Authenticated file download helper (sends Bearer JWT header and triggers browser save) */
export async function downloadAuthenticatedFile(urlOrPath: string, fallbackFileName: string): Promise<void> {
  const originBase = API_BASE.replace(/\/api\/?$/, "");
  const fullUrl = urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")
    ? urlOrPath
    : urlOrPath.startsWith("/api/")
      ? `${originBase}${urlOrPath}`
      : `${API_BASE}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;

  const token = getStoredToken();
  const response = await fetch(fullUrl, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        status: response.status,
        message: `Download failed with status ${response.status}: ${response.statusText}`,
      };
    }
    throw new ApiRequestError(errorData);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.setAttribute("download", fallbackFileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

// ----------------- TYPE DEFINITIONS -----------------

export type UserRole = "ADMIN" | "ORGANIZER" | "SUPPORT_STAFF" | "EMPLOYEE";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type BookingAccessLevel = "FULL_ACCESS" | "VIEW_ONLY";
export type RoomStatus = "ACTIVE" | "UNDER_MAINTENANCE" | "INACTIVE";
export type MeetingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
export type AttendeeResponseStatus = "ACCEPTED" | "DECLINED" | "PENDING";
export type MaterialType = "EQUIPMENT" | "STATIONERY" | "CATERING";
export type StaffRole = "TECHNICIAN" | "RECEPTIONIST" | "FACILITATOR";
export type StaffAvailability = "AVAILABLE" | "ASSIGNED" | "OFF_DUTY";
export type NotificationType = "CONFIRMATION" | "REMINDER" | "CHANGE" | "CANCELLATION";
export type NotificationChannel = "IN_APP" | "EMAIL" | "TELEGRAM";
export type NotificationStatus = "SENT" | "FAILED" | "PENDING" | "READ";
export type ApprovalDecision = "APPROVED" | "REJECTED" | "AUTO_CONFIRMED";
export type TaskType = "ACTION_ITEM" | "SETUP" | "TEARDOWN" | "SUPPORT";

export type SettingCategory =
  | "ROLE_PERMISSIONS"
  | "BOOKING_POLICY"
  | "SCHEDULING_DEFAULTS"
  | "NOTIFICATIONS"
  | "BRANDING"
  | "SECURITY";

export type SettingDataType = "BOOLEAN" | "NUMBER" | "STRING" | "JSON";

export interface SystemSettingItem {
  settingKey: string;
  settingValue: string;
  category: SettingCategory;
  dataType: SettingDataType;
  displayName: string;
  description?: string;
  isPublic: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export interface SystemSettingUpdateItem {
  settingKey: string;
  settingValue: string;
}

export interface Department {
  departmentId: number;
  name: string;
  description?: string;
  memberCount?: number;
  monthlyHourQuota?: number;
  monthlyBudgetQuota?: number;
}

export interface User {
  userId: number;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  departmentId?: number;
  departmentName?: string;
  status?: UserStatus;
  bookingAccess?: BookingAccessLevel;
  avatarUrl?: string;
  phone?: string;
  jobTitle?: string;
  createdAt?: string;
  updatedAt?: string;
  telegramChatId?: string;
  telegramUsername?: string;
  telegramReminderMinutes?: number;
  telegramNotificationsEnabled?: boolean;
  preferredLanguage?: "en" | "km";
  twoFactorEnabled?: boolean;
  ssoProvider?: string;
}

export interface TelegramStatus {
  botEnabled: boolean;
  botUsername: string;
  defaultChatId: string;
  defaultReminderMinutes: number;
  botLink: string;
}

export interface TelegramBotConfig {
  botEnabled: boolean;
  botTokenMasked?: string;
  hasToken: boolean;
  botUsername: string;
  defaultChatId: string;
  defaultReminderMinutes: number;
  botLink: string;
}

export interface TelegramBotConfigUpdate {
  botEnabled?: boolean;
  botToken?: string;
  botUsername?: string;
  defaultChatId?: string;
  defaultReminderMinutes?: number;
}

export interface TelegramValidationResult {
  valid: boolean;
  botId?: number;
  botName?: string;
  username?: string;
  errorMessage?: string;
}

export interface NotificationTemplate {
  templateId?: number;
  type: NotificationType;
  name: string;
  content: string;
  contentKm?: string;
  isCustomized: boolean;
  updatedAt?: string;
}

export interface TelegramSettingsPayload {
  telegramChatId?: string;
  telegramUsername?: string;
  telegramReminderMinutes?: number;
  telegramNotificationsEnabled?: boolean;
  preferredLanguage?: "en" | "km";
  twoFactorEnabled?: boolean;
  ssoProvider?: string;
}

export interface Room {
  roomId: number;
  name: string;
  location: string;
  capacity: number;
  status: RoomStatus;
  siteName?: string;
  timezone?: string;
  hourlyRate?: number;
  wheelchairAccessible?: boolean;
  hearingLoop?: boolean;
  brailleSignage?: boolean;
  stepFreeAccess?: boolean;
}

export interface RoomAvailability {
  roomId: number;
  name: string;
  location: string;
  capacity: number;
  status: RoomStatus;
  available: boolean;
  conflictReason?: string | null;
  nextAvailableTime?: string | null;
}

export interface Material {
  materialId: number;
  name: string;
  type: MaterialType;
  quantityAvailable: number;
  lowStockThreshold?: number;
  unitCost?: number;
  vendorName?: string;
  lowStock?: boolean;
}

export interface Staff {
  staffId: number;
  name: string;
  role: StaffRole;
  skill?: string;
  certifications?: string;
  certificationExpiry?: string;
  maxWeeklyHours?: number;
  shiftPattern?: string;
  weeklyAssignedMeetings?: number;
  weeklyAssignedHours?: number;
  availabilityStatus: StaffAvailability;
  userId?: number;
  userEmail?: string;
}

export interface StaffShift {
  shiftId?: number;
  staffId: number;
  staffName?: string;
  staffRole?: string;
  shiftDate: string;
  startTime?: string;
  endTime?: string;
  shiftType: "SHIFT" | "LEAVE" | "TRAINING";
  notes?: string;
}

export interface Vendor {
  vendorId?: number;
  name: string;
  category: "AV_EQUIPMENT" | "CATERING" | "CLEANING" | "MAINTENANCE";
  contactName?: string;
  phone?: string;
  email?: string;
  slaNotes?: string;
  status?: string;
  createdAt?: string;
}

export interface EquipmentCheckout {
  checkoutId: number;
  materialId: number;
  materialName: string;
  materialType?: string;
  meetingId?: number;
  meetingTitle?: string;
  checkedOutById: number;
  checkedOutByName: string;
  quantity: number;
  status: "CHECKED_OUT" | "RETURNED" | "OVERDUE";
  conditionOnReturn?: string;
  notes?: string;
  checkedOutAt: string;
  dueReturnAt?: string;
  returnedAt?: string;
}

export interface CateringOrder {
  orderId: number;
  meetingId: number;
  meetingTitle: string;
  requestedById: number;
  requestedByName: string;
  vendorId?: number;
  vendorName?: string;
  headcount: number;
  budgetCap?: number;
  estimatedCost?: number;
  menuNotes?: string;
  dietaryNotes?: string;
  status: string;
  createdAt: string;
}

export interface HousekeepingTask {
  taskId: number;
  roomId: number;
  roomName: string;
  meetingId?: number;
  meetingTitle?: string;
  assignedStaffId?: number;
  assignedStaffName?: string;
  title: string;
  checklistNotes?: string;
  priority: "NORMAL" | "URGENT";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  scheduledFor?: string;
  completedAt?: string;
  createdAt: string;
}

export interface MeetingChatMessage {
  messageId: number;
  meetingId: number;
  senderUserId: number;
  senderName: string;
  senderRole: string;
  content: string;
  createdAt: string;
}

export interface ApprovalRecord {
  approvalId: number;
  meetingId: number;
  approverId?: number;
  approverName?: string;
  approverEmail?: string;
  decision: ApprovalDecision;
  comments?: string;
  decidedAt: string;
}

export interface SupportAssignmentMeeting {
  meetingId: number;
  title: string;
  purpose?: string;
  roomName: string;
  roomLocation?: string;
  organizerName?: string;
  startTime: string;
  endTime: string;
  status: MeetingStatus;
  assignedRole?: string;
}

export interface SupportStaffAssignmentsResponse {
  staff: Staff | null;
  meetings: SupportAssignmentMeeting[];
  tasks: ActionItem[];
  shifts?: StaffShift[];
  housekeeping?: Array<{
    taskId: number;
    title: string;
    roomName: string;
    priority: string;
    status: string;
    checklistNotes: string;
  }>;
}

export interface MeetingAttendee {
  userId: number;
  name: string;
  email: string;
  responseStatus: AttendeeResponseStatus;
}

export interface MeetingMaterial {
  materialId: number;
  name: string;
  type: MaterialType;
  quantityRequested: number;
}

export interface MeetingStaff {
  staffId: number;
  name: string;
  role: StaffRole;
  assignedRole?: string;
}

export type RecurrenceType = "NONE" | "DAILY" | "WEEKLY" | "BI_WEEKLY" | "MONTHLY";

export interface RecurringSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  conflictReason?: string;
}

export interface RecurringPreviewResponse {
  totalGenerated: number;
  clearCount: number;
  conflictCount: number;
  slots: RecurringSlot[];
}

export type ActionItemStatus = "PENDING" | "IN_PROGRESS" | "BLOCKED" | "COMPLETED" | "SKIPPED";

export interface ActionItem {
  itemId: number;
  meetingId: number;
  meetingTitle?: string;
  assignee?: User;
  staffId?: number;
  staffName?: string;
  taskType?: TaskType;
  taskDescription: string;
  dueDate?: string;
  status: ActionItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ActionItemCreateRequest {
  assigneeId?: number;
  staffId?: number;
  taskType?: TaskType;
  taskDescription: string;
  dueDate?: string;
}

export interface MeetingMinutes {
  minutesId: number;
  meetingId: number;
  agenda?: string;
  summary?: string;
  keyDecisions?: string;
  publishedAt?: string;
  publishedBy?: User;
}

export interface MeetingMinutesRequest {
  agenda?: string;
  summary?: string;
  keyDecisions?: string;
  publishedById?: number;
}

export interface MeetingAttachment {
  attachmentId: number;
  meetingId: number;
  fileName: string;
  fileType?: string;
  fileUrl: string;
  fileSize?: number;
  uploadedAt: string;
  uploadedBy?: User;
}

export interface MeetingAttachmentCreateRequest {
  fileName: string;
  fileType?: string;
  fileUrl: string;
  fileSize?: number;
  uploadedById?: number;
}

export interface Meeting {
  meetingId: number;
  title: string;
  purpose?: string;
  status: MeetingStatus;
  startTime: string;
  endTime: string;
  isCheckedIn?: boolean;
  checkedInAt?: string;
  isHybrid?: boolean;
  videoProvider?: string;
  meetingLink?: string;
  isPrivate?: boolean;
  createdAt?: string;
  updatedAt?: string;
  seriesId?: number;
  recurrenceType?: RecurrenceType;
  organizer: User;
  room: Room;
  attendees: MeetingAttendee[];
  materials: MeetingMaterial[];
  staffAssignments: MeetingStaff[];
}

export type RoomIssueCategory =
  | "PROJECTOR_DISPLAY"
  | "VIDEO_CONFERENCE"
  | "AIR_CONDITIONING"
  | "LIGHTING"
  | "CLEANLINESS"
  | "AUDIO_MIC"
  | "OTHER";

export type IssuePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type RoomIssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export interface RoomIssue {
  issueId: number;
  roomId: number;
  roomName?: string;
  reportedById?: number;
  reportedByName?: string;
  reporterName?: string;
  category: RoomIssueCategory;
  priority: IssuePriority;
  title: string;
  description?: string;
  status: RoomIssueStatus;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export interface RoomIssueCreateRequest {
  roomId?: number;
  reportedById?: number;
  reporterName?: string;
  category: RoomIssueCategory;
  priority: IssuePriority;
  title: string;
  description?: string;
}

export interface RoomIssueUpdateRequest {
  status: RoomIssueStatus;
  resolutionNotes?: string;
}

export interface MeetingTemplate {
  templateId: number;
  name: string;
  description?: string;
  defaultPurpose?: string;
  defaultDurationMinutes: number;
  minCapacity?: number;
  defaultAgendaItems?: string;
  defaultMaterialNames?: string;
  createdByName?: string;
  createdAt?: string;
}

export interface AgendaItem {
  agendaItemId: number;
  meetingId: number;
  title: string;
  durationMinutes: number;
  presenterName?: string;
  orderIndex?: number;
  notes?: string;
}

export interface MeetingPollOption {
  optionId: number;
  optionText: string;
  votesCount: number;
}

export interface MeetingPoll {
  pollId: number;
  meetingId: number;
  question: string;
  createdByName?: string;
  isClosed: boolean;
  createdAt: string;
  userVotedOptionId?: number | null;
  totalVotes: number;
  options: MeetingPollOption[];
}

export interface MeetingFeedbackItem {
  feedbackId: number;
  userId: number;
  userName: string;
  rating: number;
  comments?: string;
  submittedAt: string;
}

export interface MeetingFeedbackSummary {
  averageRating: number;
  totalResponses: number;
  items: MeetingFeedbackItem[];
}

export interface SuggestedSlot {
  startTime: string;
  endTime: string;
  recommendedRoomId: number;
  recommendedRoomName: string;
  siteName?: string;
  roomCapacity: number;
  score: number;
  reason: string;
}

export interface BlackoutDate {
  blackoutId: number;
  title: string;
  startDateTime: string;
  endDateTime: string;
  roomId?: number | null;
  roomName?: string;
  siteName?: string;
  reason?: string;
}

export interface WaitlistEntry {
  waitlistId: number;
  roomId: number;
  roomName: string;
  requesterId: number;
  requesterName: string;
  title: string;
  purpose?: string;
  startTime: string;
  endTime: string;
  status: string;
  promotedMeetingId?: number | null;
  createdAt: string;
}

export interface CalendarConnection {
  connectionId: number;
  provider: string;
  externalEmail: string;
  syncEnabled: boolean;
  twoWayBusyImport: boolean;
  lastSyncedAt?: string;
  status: string;
  icsFeedUrl: string;
}

export interface RoomDisplayStatus {
  room: Room;
  isOccupied: boolean;
  currentMeeting?: Meeting | null;
  nextMeeting?: Meeting | null;
  secondsRemainingInCurrentMeeting?: number | null;
  minutesUntilNextMeeting?: number | null;
  currentTime: string;
  todaySchedule: Meeting[];
  activeIssues: RoomIssue[];
}

export interface RoomUtilization {
  roomId: number;
  roomName: string;
  capacity: number;
  totalMeetings: number;
  totalHours: number;
  utilizationPct: number;
}

export interface DepartmentUsage {
  departmentId?: number;
  departmentName: string;
  totalMeetings: number;
  totalHours: number;
  percentage: number;
}

export interface HeatmapCell {
  dayOfWeek: number;
  dayName: string;
  hour: number;
  meetingCount: number;
  intensity: number;
}

export interface AnalyticsSummary {
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  autoReleasedNoShows: number;
  totalMeetingHours: number;
  overallFacilityUtilizationPct: number;
  cancellationRatePct: number;
  noShowRatePct: number;
  roomUtilizations: RoomUtilization[];
  departmentUsages: DepartmentUsage[];
  heatmap: HeatmapCell[];
}

export interface CostChargebackReport {
  totalRoomCost: number;
  totalCateringCost: number;
  totalLaborCost: number;
  grandTotalCost: number;
  avgCostPerMeeting: number;
  departments: Array<{
    departmentId?: number;
    departmentName: string;
    meetingCount: number;
    totalHours: number;
    monthlyHourQuota: number;
    monthlyBudgetQuota: number;
    roomCost: number;
    cateringCost: number;
    laborCost: number;
    totalCost: number;
  }>;
}

export interface EmployeeMeetingLoad {
  userId: number;
  name: string;
  email: string;
  departmentName: string;
  totalMeetings: number;
  totalHours: number;
  avgHoursPerWeek: number;
  backToBackCount: number;
  loadStatus: "HEALTHY" | "HIGH" | "OVERLOADED";
}

export interface ScheduledReport {
  reportId?: number;
  name: string;
  reportType: string;
  format: string;
  frequency: string;
  recipientEmail?: string;
  lastSentAt?: string;
  createdAt?: string;
}

export interface PolicyRule {
  ruleId?: number;
  name: string;
  conditionType: string;
  ruleValue?: string;
  action: "WARN" | "REQUIRE_APPROVAL" | "BLOCK";
  isEnabled?: boolean;
  createdAt?: string;
}

export interface BookingDelegateRecord {
  delegateId: number;
  ownerUserId?: number;
  delegateUserId: number;
  delegateName: string;
  delegateEmail: string;
  canBookOnBehalf: boolean;
  canApprove: boolean;
  createdAt?: string;
}

export interface EventGroup {
  eventId: number;
  name: string;
  description?: string;
  organizerName: string;
  startTime: string;
  endTime: string;
  roomIdsCsv: string;
  meetingIdsCsv: string;
  status: string;
}

export interface VisitorPass {
  visitorId: number;
  fullName: string;
  email?: string;
  company?: string;
  meetingId?: number;
  meetingTitle?: string;
  hostName?: string;
  visitDate: string;
  badgeCode: string;
  ndaAccepted: boolean;
  ndaAcceptedAt?: string;
  checkedInAt?: string;
  checkedOutAt?: string;
  status: "PRE_REGISTERED" | "CHECKED_IN" | "CHECKED_OUT";
}

export interface ApiKeyItem {
  keyId: number;
  name: string;
  keyPrefix: string;
  scopes: string;
  active: boolean;
  createdAt: string;
  rawSecret?: string;
}

export interface WebhookEndpoint {
  webhookId?: number;
  name: string;
  targetUrl: string;
  eventsCsv?: string;
  secretToken?: string;
  active?: boolean;
  lastStatus?: string;
  createdAt?: string;
}

export interface MeetingCreateRequest {
  title: string;
  purpose?: string;
  organizerId: number;
  roomId: number;
  startTime: string;
  endTime: string;
  isHybrid?: boolean;
  videoProvider?: string;
  meetingLink?: string;
  isPrivate?: boolean;
  attendeeIds?: number[];
  materials?: { materialId: number; quantityRequested: number }[];
  staffAssignments?: { staffId: number; assignedRole?: string }[];
}

export interface RecurringMeetingCreateRequest extends MeetingCreateRequest {
  recurrenceType: RecurrenceType;
  repeatInterval?: number;
  daysOfWeek?: string;
  endDate?: string;
  occurrencesCount?: number;
  skipConflictedDates?: boolean;
}

export interface NotificationItem {
  notificationId: number;
  meetingId?: number;
  meetingTitle?: string;
  recipientId: number;
  recipientName?: string;
  type: NotificationType;
  channel?: NotificationChannel;
  message?: string;
  sentAt?: string;
  status: NotificationStatus;
}

export interface DashboardSummary {
  totalMeetings: number;
  pendingMeetings: number;
  confirmedMeetings: number;
  completedMeetings: number;
  cancelledMeetings: number;
  totalRooms: number;
  activeRooms: number;
  totalStaff: number;
  availableStaff: number;
  totalMaterials: number;
  upcomingMeetings: Meeting[];
}

export interface SystemInfo {
  appName: string;
  version: string;
  builder?: string;
  environment?: string;
  status: string;
  serverTime?: string;
}

export type AuditActionType =
  | "CREATE"
  | "UPDATE"
  | "APPROVE"
  | "CANCEL"
  | "DELETE"
  | "ROLE_CHANGE"
  | "STATUS_CHANGE"
  | "LOGIN";

export type AuditEntityType =
  | "MEETING"
  | "ROOM"
  | "MATERIAL"
  | "STAFF"
  | "USER"
  | "DEPARTMENT"
  | "SYSTEM";

export interface AuditLog {
  logId: number;
  actorId?: number;
  actorName: string;
  actorEmail?: string;
  actionType: AuditActionType;
  entityType: AuditEntityType;
  entityId?: number;
  entityName?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditLogSummary {
  totalLogs: number;
  logsToday: number;
  approvalActions: number;
  securityActions: number;
  actionDistribution: Record<string, number>;
}

export interface ApiError {
  timestamp?: string;
  status?: number;
  error?: string;
  message: string;
  validationErrors?: Record<string, string>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  departmentId?: number;
  status?: UserStatus;
  avatarUrl?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}

// ----------------- TOKEN & USER STORAGE HELPERS -----------------

const TOKEN_KEY = "mms_jwt_token";
const USER_KEY = "mms_user_profile";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

// ----------------- GENERIC REQUEST HANDLER -----------------

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const token = getStoredToken();
  const isKioskPath =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/room-display/");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : isKioskPath && KIOSK_TOKEN
        ? { "X-Kiosk-Token": KIOSK_TOKEN }
        : {}),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !endpoint.startsWith("/auth/login") &&
      !isKioskPath
    ) {
      setStoredToken(null);
      setStoredUser(null);
      if (!window.location.pathname.startsWith("/login")) {
        const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login?returnUrl=${returnTo}`;
      }
    }

    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        status: response.status,
        message: `Request failed with status ${response.status}: ${response.statusText}`,
      };
    }
    throw new ApiRequestError(errorData);
  }

  // Handle 204 No Content or empty responses
  if (response.status === 204) {
    return null as unknown as T;
  }

  const text = await response.text();
  if (!text || !text.trim()) {
    return null as unknown as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

// ----------------- API CLIENTS -----------------

export const api = {
  // Authentication & Session
  auth: {
    login: async (data: LoginRequest) => {
      const res = await request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (res.token) {
        setStoredToken(res.token);
      }
      if (res.user) {
        setStoredUser(res.user);
      }
      return res;
    },
    register: async (data: RegisterRequest) => {
      const res = await request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (res.token) {
        setStoredToken(res.token);
      }
      if (res.user) {
        setStoredUser(res.user);
      }
      return res;
    },
    me: () => request<User>("/auth/me"),
    updateLanguage: async (language: "en" | "km") => {
      const updated = await request<User>("/auth/language", {
        method: "PATCH",
        body: JSON.stringify({ language }),
      });
      if (updated) setStoredUser(updated);
      return updated;
    },
    revokeOtherSessions: async () => {
      const res = await request<AuthResponse>("/auth/revoke-sessions", {
        method: "POST",
      });
      if (res.token) {
        setStoredToken(res.token);
      }
      if (res.user) {
        setStoredUser(res.user);
      }
      return res;
    },
    logout: () => {
      setStoredToken(null);
      setStoredUser(null);
    },
  },
  // Dashboard & Metrics
  dashboard: {
    getSummary: () => request<DashboardSummary>("/dashboard/summary"),
  },

  // Rooms
  rooms: {
    getAll: () => request<Room[]>("/rooms"),
    getById: (id: number) => request<Room>(`/rooms/${id}`),
    getDisplayStatus: (roomId: number) => request<RoomDisplayStatus>(`/rooms/${roomId}/display-status`),
    checkAvailability: (id: number, start: string, end: string) =>
      request<RoomAvailability>(`/rooms/${id}/availability?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`),
    getAvailable: (start: string, end: string, minCapacity?: number) => {
      let query = `start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
      if (minCapacity) query += `&minCapacity=${minCapacity}`;
      return request<RoomAvailability[]>(`/rooms/available?${query}`);
    },
    create: (data: Partial<Room>) =>
      request<Room>("/rooms", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Room>) =>
      request<Room>(`/rooms/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/rooms/${id}`, { method: "DELETE" }),
  },

  // Meetings
  meetings: {
    getAll: () => request<Meeting[]>("/meetings"),
    getById: (id: number) => request<Meeting>(`/meetings/${id}`),
    getByOrganizer: (organizerId: number) => request<Meeting[]>(`/meetings/organizer/${organizerId}`),
    getByStatus: (status: MeetingStatus) => request<Meeting[]>(`/meetings/status/${status}`),
    getCalendar: (start: string, end: string, roomId?: number) => {
      let query = `start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
      if (roomId) query += `&roomId=${roomId}`;
      return request<Meeting[]>(`/meetings/calendar?${query}`);
    },
    create: (data: MeetingCreateRequest) =>
      request<Meeting>("/meetings", { method: "POST", body: JSON.stringify(data) }),
    previewRecurring: (data: RecurringMeetingCreateRequest) =>
      request<RecurringPreviewResponse>("/meetings/recurring/preview", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    createRecurring: (data: RecurringMeetingCreateRequest) =>
      request<Meeting[]>("/meetings/recurring", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getRecurringSeries: (seriesId: number) =>
      request<Meeting[]>(`/meetings/recurring/${seriesId}`),
    cancelRecurringSeries: (seriesId: number, futureOnly = true, reason?: string) => {
      const params = new URLSearchParams({ futureOnly: String(futureOnly) });
      if (reason) params.append("reason", reason);
      return request<Meeting[]>(`/meetings/recurring/${seriesId}/cancel?${params.toString()}`, {
        method: "PATCH",
      });
    },
    update: (id: number, data: Partial<MeetingCreateRequest>) =>
      request<Meeting>(`/meetings/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    approve: (id: number, comments?: string) =>
      request<Meeting>(
        `/meetings/${id}/approve${comments ? `?comments=${encodeURIComponent(comments)}` : ""}`,
        { method: "PATCH" }
      ),
    reject: (id: number, comments?: string) =>
      request<Meeting>(
        `/meetings/${id}/reject${comments ? `?comments=${encodeURIComponent(comments)}` : ""}`,
        { method: "PATCH" }
      ),
    getApprovals: (id: number) =>
      request<ApprovalRecord[]>(`/meetings/${id}/approvals`),
    cancel: (id: number, reason?: string) => {
      const query = reason ? `?reason=${encodeURIComponent(reason)}` : "";
      return request<Meeting>(`/meetings/${id}/cancel${query}`, { method: "PATCH" });
    },
    checkIn: (id: number) =>
      request<Meeting>(`/meetings/${id}/check-in`, { method: "PATCH" }),
    endEarly: (id: number) =>
      request<Meeting>(`/meetings/${id}/end-early`, { method: "PATCH" }),
    updateRSVP: (id: number, userId: number, status: AttendeeResponseStatus) =>
      request<void>(`/meetings/${id}/attendee/${userId}/rsvp?status=${status}`, { method: "PATCH" }),

    // Meeting Minutes (MOM)
    getMinutes: (id: number) => request<MeetingMinutes | null>(`/meetings/${id}/minutes`),
    saveMinutes: (id: number, data: MeetingMinutesRequest) =>
      request<MeetingMinutes>(`/meetings/${id}/minutes`, {
        method: "POST",
        body: JSON.stringify(data),
      }),

    // Action Items within Meeting
    getActionItems: (id: number) => request<ActionItem[]>(`/meetings/${id}/actions`),
    createActionItem: (id: number, data: ActionItemCreateRequest) =>
      request<ActionItem>(`/meetings/${id}/actions`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    carryOverActionItems: (id: number) =>
      request<ActionItem[]>(`/meetings/${id}/actions/carry-over`, {
        method: "POST",
      }),

    // Attachments within Meeting
    getAttachments: (id: number) => request<MeetingAttachment[]>(`/meetings/${id}/attachments`),
    // Per-Meeting Chat
    getChat: (id: number) => request<MeetingChatMessage[]>(`/meetings/${id}/chat`),
    postChat: (id: number, content: string) =>
      request<MeetingChatMessage>(`/meetings/${id}/chat`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }),
    addAttachment: (id: number, data: MeetingAttachmentCreateRequest) =>
      request<MeetingAttachment>(`/meetings/${id}/attachments`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    uploadAttachment: async (id: number, file: File, uploadedById?: number): Promise<MeetingAttachment> => {
      const formData = new FormData();
      formData.append("file", file);
      if (uploadedById) formData.append("uploadedById", String(uploadedById));
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/meetings/${id}/attachments/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (!res.ok) {
        let msg = `Upload failed (${res.status})`;
        try {
          const err = await res.json();
          msg = err?.message || err?.error || msg;
        } catch {
          // ignore
        }
        throw new Error(msg);
      }
      return res.json();
    },

    // Collaboration: Time-boxed Agenda Builder
    getAgenda: (id: number) => request<AgendaItem[]>(`/meetings/${id}/agenda`),
    addAgendaItem: (id: number, data: { title: string; durationMinutes: number; presenterName?: string; notes?: string }) =>
      request<AgendaItem>(`/meetings/${id}/agenda`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    deleteAgendaItem: (agendaItemId: number) =>
      request<void>(`/agenda/${agendaItemId}`, { method: "DELETE" }),

    // Collaboration: Quick Polls
    getPolls: (id: number) => request<MeetingPoll[]>(`/meetings/${id}/polls`),
    createPoll: (id: number, data: { question: string; options: string[] }) =>
      request<MeetingPoll>(`/meetings/${id}/polls`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    votePoll: (pollId: number, optionId: number) =>
      request<MeetingPoll>(`/polls/${pollId}/vote?optionId=${optionId}`, { method: "POST" }),
    closePoll: (pollId: number) =>
      request<MeetingPoll>(`/polls/${pollId}/close`, { method: "PATCH" }),

    // Collaboration: Post-Meeting Feedback
    getFeedback: (id: number) => request<MeetingFeedbackSummary>(`/meetings/${id}/feedback`),
    submitFeedback: (id: number, data: { rating: number; comments?: string }) =>
      request<MeetingFeedbackSummary>(`/meetings/${id}/feedback`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  // Meeting Templates
  templates: {
    getAll: () => request<MeetingTemplate[]>("/templates"),
    create: (data: Partial<MeetingTemplate>) =>
      request<MeetingTemplate>("/templates", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: number) => request<void>(`/templates/${id}`, { method: "DELETE" }),
  },

  // Action Items Global Management
  actionItems: {
    getUserItems: (userId: number, status?: ActionItemStatus) =>
      request<ActionItem[]>(
        `/actions/user/${userId}${status ? `?status=${encodeURIComponent(status)}` : ""}`
      ),
    getOverdue: () => request<ActionItem[]>("/actions/overdue"),
    updateStatus: (itemId: number, status: ActionItemStatus) =>
      request<ActionItem>(`/actions/${itemId}/status?status=${encodeURIComponent(status)}`, {
        method: "PATCH",
      }),
    delete: (itemId: number) =>
      request<void>(`/actions/${itemId}`, { method: "DELETE" }),
  },

  // Meeting Attachments Global Operations
  attachments: {
    delete: (attachmentId: number) =>
      request<void>(`/attachments/${attachmentId}`, { method: "DELETE" }),
  },

  // Materials & Equipment
  materials: {
    getAll: () => request<Material[]>("/materials"),
    getLowStock: () => request<Material[]>("/materials/low-stock"),
    getById: (id: number) => request<Material>(`/materials/${id}`),
    getByType: (type: MaterialType) => request<Material[]>(`/materials/type/${type}`),
    create: (data: Partial<Material>) =>
      request<Material>("/materials", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Material>) =>
      request<Material>(`/materials/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/materials/${id}`, { method: "DELETE" }),
  },

  // Support Staff
  staff: {
    getAll: () => request<Staff[]>("/staff"),
    getMyAssignments: () => request<SupportStaffAssignmentsResponse>("/staff/me/assignments"),
    getById: (id: number) => request<Staff>(`/staff/${id}`),
    getByRole: (role: StaffRole) => request<Staff[]>(`/staff/role/${role}`),
    getAvailable: (start: string, end: string) =>
      request<Staff[]>(`/staff/available?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`),
    getRecommended: (start: string, end: string, requiredSkill?: string) =>
      request<Staff[]>(
        `/staff/recommended?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}${requiredSkill ? `&requiredSkill=${encodeURIComponent(requiredSkill)}` : ""}`
      ),
    getWorkload: () => request<Staff[]>("/staff/workload"),
    getShifts: (staffId?: number) =>
      request<StaffShift[]>(`/staff/shifts${staffId ? `?staffId=${staffId}` : ""}`),
    createShift: (data: StaffShift) =>
      request<StaffShift>("/staff/shifts", { method: "POST", body: JSON.stringify(data) }),
    deleteShift: (shiftId: number) =>
      request<void>(`/staff/shifts/${shiftId}`, { method: "DELETE" }),
    create: (data: Partial<Staff>) =>
      request<Staff>("/staff", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Staff>) =>
      request<Staff>(`/staff/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/staff/${id}`, { method: "DELETE" }),
  },

  // Users & Departments
  users: {
    getAll: () => request<User[]>("/users"),
    getById: (id: number) => request<User>(`/users/${id}`),
    create: (data: Partial<User>) =>
      request<User>("/users", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<User>) =>
      request<User>(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    updateStatus: (id: number, status: UserStatus) =>
      request<User>(`/users/${id}/status?status=${status}`, { method: "PATCH" }),
    updateBookingAccess: (id: number, access: BookingAccessLevel) =>
      request<User>(`/users/${id}/booking-access?access=${access}`, { method: "PATCH" }),
    delete: (id: number) => request<void>(`/users/${id}`, { method: "DELETE" }),
  },
  departments: {
    getAll: () => request<Department[]>("/departments"),
    getById: (id: number) => request<Department>(`/departments/${id}`),
    create: (data: Partial<Department>) =>
      request<Department>("/departments", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Department>) =>
      request<Department>(`/departments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/departments/${id}`, { method: "DELETE" }),
  },

  // Notifications
  notifications: {
    getByUser: (userId: number) => request<NotificationItem[]>(`/notifications/user/${userId}`),
    updateStatus: (id: number, status: NotificationStatus) =>
      request<void>(`/notifications/${id}/status?status=${status}`, { method: "PATCH" }),
    markAsRead: (id: number) =>
      request<void>(`/notifications/${id}/status?status=READ`, { method: "PATCH" }),
    markAllAsRead: (userId: number) =>
      request<void>(`/notifications/user/${userId}/read-all`, { method: "PATCH" }),
    runDigest: () =>
      request<{ date?: string; meetingsToday?: number; usersNotified?: number; skipped?: boolean; reason?: string }>(
        "/notifications/digest/run",
        { method: "POST" }
      ),
    runEscalations: () =>
      request<{ checkedMeetings: number; supportEscalations: number; rsvpEscalations: number; alerts: string[] }>(
        "/notifications/escalations/run",
        { method: "POST" }
      ),
  },

  // Dynamic System Settings & Governance
  systemSettings: {
    getPublic: () => request<SystemSettingItem[]>("/system/settings"),
    getAll: () => request<SystemSettingItem[]>("/system/settings/all"),
    getByCategory: (category: SettingCategory) =>
      request<SystemSettingItem[]>(`/system/settings/category/${category}`),
    batchUpdate: (updates: SystemSettingUpdateItem[]) =>
      request<SystemSettingItem[]>("/system/settings", {
        method: "PUT",
        body: JSON.stringify(updates),
      }),
    updateSingle: (key: string, value: string) =>
      request<SystemSettingItem>(
        `/system/settings/${encodeURIComponent(key)}?value=${encodeURIComponent(value)}`,
        { method: "PATCH" }
      ),
    resetToDefaults: () =>
      request<void>("/system/settings/reset", { method: "POST" }),
  },

  // System Version & Metadata
  system: {
    getInfo: () => request<SystemInfo>("/system/info"),
  },

  // Audit Logs & Security
  auditLogs: {
    getAll: (params?: {
      actionType?: string;
      entityType?: string;
      keyword?: string;
      startDate?: string;
      endDate?: string;
      page?: number;
      size?: number;
    }) => {
      const query = new URLSearchParams();
      if (params?.actionType) query.append("actionType", params.actionType);
      if (params?.entityType) query.append("entityType", params.entityType);
      if (params?.keyword) query.append("keyword", params.keyword);
      if (params?.startDate) query.append("startDate", params.startDate);
      if (params?.endDate) query.append("endDate", params.endDate);
      if (params?.page !== undefined) query.append("page", String(params.page));
      if (params?.size !== undefined) query.append("size", String(params.size));
      const queryString = query.toString() ? `?${query.toString()}` : "";
      return request<{
        content: AuditLog[];
        totalElements: number;
        totalPages: number;
        number: number;
      }>(`/audit-logs${queryString}`);
    },
    getSummary: () => request<AuditLogSummary>("/audit-logs/summary"),
    getById: (id: number) => request<AuditLog>(`/audit-logs/${id}`),
    exportCsvUrl: (params?: {
      actionType?: string;
      entityType?: string;
      keyword?: string;
      startDate?: string;
      endDate?: string;
    }) => {
      const query = new URLSearchParams();
      if (params?.actionType) query.append("actionType", params.actionType);
      if (params?.entityType) query.append("entityType", params.entityType);
      if (params?.keyword) query.append("keyword", params.keyword);
      if (params?.startDate) query.append("startDate", params.startDate);
      if (params?.endDate) query.append("endDate", params.endDate);
      const queryString = query.toString() ? `?${query.toString()}` : "";
      return `${API_BASE}/audit-logs/export${queryString}`;
    },
  },

  // Telegram Multi-Channel Alerts & Templates
  telegram: {
    getStatus: () => request<TelegramStatus>("/telegram/status"),
    getConfig: () => request<TelegramBotConfig>("/telegram/config"),
    updateConfig: (data: TelegramBotConfigUpdate) =>
      request<TelegramBotConfig>("/telegram/config", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    validateToken: (token?: string) =>
      request<TelegramValidationResult>("/telegram/validate-token", {
        method: "POST",
        body: JSON.stringify({ token: token || "" }),
      }),
    sendTest: (chatId?: string, customMessage?: string) =>
      request<{ success: boolean; targetChatId: string; message: string }>("/telegram/test", {
        method: "POST",
        body: JSON.stringify({ chatId, customMessage }),
      }),
    getTemplates: () => request<NotificationTemplate[]>("/telegram/templates"),
    updateTemplate: (type: NotificationType, content: string, contentKm?: string) =>
      request<NotificationTemplate>(`/telegram/templates/${type}`, {
        method: "PUT",
        body: JSON.stringify({ content, contentKm }),
      }),
    resetTemplate: (type: NotificationType) =>
      request<NotificationTemplate>(`/telegram/templates/${type}/reset`, {
        method: "POST",
      }),
    previewTemplate: (type: NotificationType, content?: string, language?: "en" | "km") =>
      request<{ rendered: string }>("/telegram/templates/preview", {
        method: "POST",
        body: JSON.stringify({ type, content, language }),
      }),
    updateUserSettings: (userId: number, payload: TelegramSettingsPayload) =>
      request<User>(`/telegram/users/${userId}/settings`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    setWebhook: (webhookUrl: string) =>
      request<{ ok: boolean; description?: string }>("/telegram/set-webhook", {
        method: "POST",
        body: JSON.stringify({ webhookUrl }),
      }),
    simulateCommand: (chatId: string, text: string) =>
      request<{ ok: boolean; reply: string; chatId?: string }>("/telegram/webhook/simulate", {
        method: "POST",
        body: JSON.stringify({ chatId, text }),
      }),
  },

  // Facility & Room Issues
  issues: {
    getForRoom: (roomId: number) => request<RoomIssue[]>(`/rooms/${roomId}/issues`),
    report: (roomId: number, data: RoomIssueCreateRequest, userId?: number) =>
      request<RoomIssue>(`/rooms/${roomId}/issues${userId ? `?userId=${userId}` : ""}`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getAll: () => request<RoomIssue[]>("/issues"),
    updateStatus: (issueId: number, data: RoomIssueUpdateRequest) =>
      request<RoomIssue>(`/issues/${issueId}/status`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  // Space Intelligence & Utilization Analytics
  analytics: {
    getSummary: (start?: string, end?: string) => {
      let query = "";
      if (start && end) {
        query = `?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
      }
      return request<AnalyticsSummary>(`/analytics${query}`);
    },
    getCostChargeback: (start?: string, end?: string) => {
      let query = "";
      if (start && end) {
        query = `?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
      }
      return request<CostChargebackReport>(`/analytics/cost-chargeback${query}`);
    },
    getMeetingLoad: (start?: string, end?: string) => {
      let query = "";
      if (start && end) {
        query = `?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
      }
      return request<EmployeeMeetingLoad[]>(`/analytics/meeting-load${query}`);
    },
    exportCsvUrl: `${API_BASE}/analytics/export-csv`,
    getScheduledReports: () => request<ScheduledReport[]>("/analytics/scheduled-reports"),
    createScheduledReport: (data: ScheduledReport) =>
      request<ScheduledReport>("/analytics/scheduled-reports", { method: "POST", body: JSON.stringify(data) }),
    runScheduledReport: (id: number) =>
      request<ScheduledReport>(`/analytics/scheduled-reports/${id}/run`, { method: "POST" }),
    deleteScheduledReport: (id: number) =>
      request<void>(`/analytics/scheduled-reports/${id}`, { method: "DELETE" }),
  },

  governance: {
    getPolicyRules: () => request<PolicyRule[]>("/governance/policy-rules"),
    createPolicyRule: (data: PolicyRule) =>
      request<PolicyRule>("/governance/policy-rules", { method: "POST", body: JSON.stringify(data) }),
    togglePolicyRule: (id: number) =>
      request<PolicyRule>(`/governance/policy-rules/${id}/toggle`, { method: "PATCH" }),
    deletePolicyRule: (id: number) =>
      request<void>(`/governance/policy-rules/${id}`, { method: "DELETE" }),
  },

  security: {
    setup2Fa: () => request<{ secret: string; otpAuthUri: string; twoFactorEnabled: boolean }>("/security/2fa/setup", { method: "POST" }),
    verify2Fa: (code: string) =>
      request<{ twoFactorEnabled: boolean; message: string }>("/security/2fa/verify", {
        method: "POST",
        body: JSON.stringify({ code }),
      }),
    disable2Fa: () => request<{ twoFactorEnabled: boolean; message: string }>("/security/2fa/disable", { method: "POST" }),
    getSsoConfig: () =>
      request<{ googleEnabled: boolean; microsoftEnabled: boolean; activeDirectoryEnabled: boolean; adDomain: string; clientId: string }>(
        "/security/sso-config"
      ),
    updateSsoConfig: (data: Record<string, unknown>) =>
      request<Record<string, unknown>>("/security/sso-config", { method: "PUT", body: JSON.stringify(data) }),
    getDelegates: () => request<BookingDelegateRecord[]>("/security/delegates"),
    addDelegate: (delegateUserId: number, canBookOnBehalf = true, canApprove = false) =>
      request<BookingDelegateRecord>("/security/delegates", {
        method: "POST",
        body: JSON.stringify({ delegateUserId, canBookOnBehalf, canApprove }),
      }),
    removeDelegate: (id: number) => request<void>(`/security/delegates/${id}`, { method: "DELETE" }),
  },

  privacy: {
    exportGdpr: () => request<Record<string, unknown>>("/privacy/gdpr-export"),
    purgeRetention: (days?: number) =>
      request<{ retentionDays: number; purgedNotifications: number; purgedAuditLogs: number }>(
        `/privacy/retention-purge${days ? `?days=${days}` : ""}`,
        { method: "POST" }
      ),
    anonymizeMe: () => request<{ anonymized: boolean; message: string }>("/privacy/me/anonymize", { method: "DELETE" }),
  },

  events: {
    getAll: () => request<EventGroup[]>("/events"),
    createMultiRoom: (data: {
      name: string;
      description?: string;
      startTime: string;
      endTime: string;
      roomIds: number[];
      isHybrid?: boolean;
      isPrivate?: boolean;
    }) => request<Record<string, unknown>>("/events/multi-room", { method: "POST", body: JSON.stringify(data) }),
  },

  visitors: {
    getAll: () => request<VisitorPass[]>("/visitors"),
    create: (data: { fullName: string; email?: string; company?: string; meetingId?: number; visitDate?: string }) =>
      request<VisitorPass>("/visitors", { method: "POST", body: JSON.stringify(data) }),
    checkIn: (id: number, ndaAccepted = true) =>
      request<VisitorPass>(`/visitors/${id}/check-in?ndaAccepted=${ndaAccepted}`, { method: "PATCH" }),
    checkOut: (id: number) => request<VisitorPass>(`/visitors/${id}/check-out`, { method: "PATCH" }),
    getEmergencyHeadcount: () =>
      request<{
        generatedAt: string;
        checkedInVisitorsCount: number;
        activeMeetingParticipantsCount: number;
        totalOnSiteHeadcount: number;
        checkedInVisitors: VisitorPass[];
        activeRooms: Array<{ meetingId: number; title: string; roomName: string; siteName: string; headcount: number; organizer: string }>;
      }>("/visitors/emergency-headcount"),
  },

  developer: {
    getApiKeys: () => request<ApiKeyItem[]>("/developer/api-keys"),
    createApiKey: (name: string, scopes?: string) =>
      request<ApiKeyItem>("/developer/api-keys", { method: "POST", body: JSON.stringify({ name, scopes }) }),
    deleteApiKey: (id: number) => request<void>(`/developer/api-keys/${id}`, { method: "DELETE" }),
    getWebhooks: () => request<WebhookEndpoint[]>("/developer/webhooks"),
    createWebhook: (data: WebhookEndpoint) =>
      request<WebhookEndpoint>("/developer/webhooks", { method: "POST", body: JSON.stringify(data) }),
    testWebhook: (id: number) => request<WebhookEndpoint>(`/developer/webhooks/${id}/test`, { method: "POST" }),
    deleteWebhook: (id: number) => request<void>(`/developer/webhooks/${id}`, { method: "DELETE" }),
  },

  // Smart Scheduling (Find-a-Time, Blackouts, Waitlist)
  scheduling: {
    findATime: (data: {
      date: string;
      durationMinutes?: number;
      minCapacity?: number;
      siteName?: string;
      attendeeIds?: number[];
    }) =>
      request<SuggestedSlot[]>("/scheduling/find-a-time", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  blackouts: {
    getAll: () => request<BlackoutDate[]>("/blackouts"),
    create: (data: {
      title: string;
      startDateTime: string;
      endDateTime: string;
      roomId?: number;
      siteName?: string;
      reason?: string;
    }) =>
      request<BlackoutDate>("/blackouts", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: number) => request<void>(`/blackouts/${id}`, { method: "DELETE" }),
  },

  waitlist: {
    getAll: () => request<WaitlistEntry[]>("/waitlist"),
    join: (data: {
      roomId: number;
      title: string;
      purpose?: string;
      startTime: string;
      endTime: string;
    }) =>
      request<WaitlistEntry>("/waitlist", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    cancel: (id: number) => request<void>(`/waitlist/${id}`, { method: "DELETE" }),
  },

  calendarSync: {
    getConnections: () => request<CalendarConnection[]>("/calendar-sync/connections"),
    upsertConnection: (data: {
      provider: string;
      externalEmail: string;
      syncEnabled?: boolean;
      twoWayBusyImport?: boolean;
    }) =>
      request<CalendarConnection>("/calendar-sync/connections", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    syncNow: () =>
      request<{ syncedCount: number; lastSyncedAt: string; message: string }>("/calendar-sync/sync-now", {
        method: "POST",
      }),
    deleteConnection: (id: number) =>
      request<void>(`/calendar-sync/connections/${id}`, { method: "DELETE" }),
  },

  // Operations: Vendors, Check-Out/Return, Catering, Housekeeping
  operations: {
    getVendors: () => request<Vendor[]>("/operations/vendors"),
    createVendor: (data: Partial<Vendor>) =>
      request<Vendor>("/operations/vendors", { method: "POST", body: JSON.stringify(data) }),
    updateVendor: (id: number, data: Partial<Vendor>) =>
      request<Vendor>(`/operations/vendors/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteVendor: (id: number) =>
      request<void>(`/operations/vendors/${id}`, { method: "DELETE" }),
    getCheckouts: () => request<EquipmentCheckout[]>("/operations/checkouts"),
    createCheckout: (data: {
      materialId: number;
      meetingId?: number;
      quantity: number;
      dueReturnAt?: string;
      notes?: string;
    }) =>
      request<EquipmentCheckout>("/operations/checkouts", { method: "POST", body: JSON.stringify(data) }),
    returnCheckout: (id: number, data?: { conditionOnReturn?: string; notes?: string }) =>
      request<EquipmentCheckout>(`/operations/checkouts/${id}/return`, {
        method: "PATCH",
        body: JSON.stringify(data || {}),
      }),
    getCatering: () => request<CateringOrder[]>("/operations/catering"),
    getMeetingCatering: (meetingId: number) =>
      request<CateringOrder[]>(`/operations/catering/meeting/${meetingId}`),
    createCatering: (data: {
      meetingId: number;
      vendorId?: number;
      headcount: number;
      budgetCap?: number;
      estimatedCost?: number;
      menuNotes?: string;
      dietaryNotes?: string;
    }) =>
      request<CateringOrder>("/operations/catering", { method: "POST", body: JSON.stringify(data) }),
    updateCateringStatus: (id: number, status: string) =>
      request<CateringOrder>(`/operations/catering/${id}/status?status=${encodeURIComponent(status)}`, {
        method: "PATCH",
      }),
    getHousekeeping: () => request<HousekeepingTask[]>("/operations/housekeeping"),
    createHousekeeping: (data: {
      roomId: number;
      meetingId?: number;
      assignedStaffId?: number;
      title: string;
      checklistNotes?: string;
      priority?: "NORMAL" | "URGENT";
      scheduledFor?: string;
    }) =>
      request<HousekeepingTask>("/operations/housekeeping", { method: "POST", body: JSON.stringify(data) }),
    updateHousekeepingStatus: (id: number, status: string) =>
      request<HousekeepingTask>(`/operations/housekeeping/${id}/status?status=${encodeURIComponent(status)}`, {
        method: "PATCH",
      }),
  },
};

