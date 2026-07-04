import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import userProfileReducer from "./userProfileSlice";
import appointmentsReducer from "./appointmentsSlice";
import notificationsReducer from "./notificationsSlice";
import messagesReducer from "./messagesSlice";
import wellnessReducer from "./wellnessSlice";
import journalsReducer from "./journalsSlice";
import peerSupportReducer from "./peerSupportSlice";
import counsellorsReducer from "./counsellorsSlice";
import revenueReducer from "./revenueSlice";
import uiReducer from "./uiSlice";
import packagesReducer from "./packagesSlice";
import resourcesReducer from "./resourcesSlice";
import reportsReducer from "./reportsSlice";
export const store = configureStore({
    reducer: {
        auth: authReducer,
        userProfile: userProfileReducer,
        appointments: appointmentsReducer,
        notifications: notificationsReducer,
        messages: messagesReducer,
        wellness: wellnessReducer,
        journals: journalsReducer,
        peerSupport: peerSupportReducer,
        counsellors: counsellorsReducer,
        revenue: revenueReducer,
        ui: uiReducer,
        packages: packagesReducer,
        resources: resourcesReducer,
        reports: reportsReducer,
    },
});

