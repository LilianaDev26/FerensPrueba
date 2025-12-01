import { createRouter, createWebHistory } from "vue-router";
import TasksView from "../views/tasksView.vue";

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "tasks", component: TasksView }
  ]
});
