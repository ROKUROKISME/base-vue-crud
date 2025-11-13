import { ref } from "vue";
import axios from "axios";
import VueCookies from "vue-cookies";
import router from "@/router";
import { useAuthStore } from "@/stores/auth";

axios.defaults.baseURL = "http://127.0.0.1:3001/";

export default function usePosts() {
  const authStore = useAuthStore();
  const user = ref([]);
  const error = ref(false);

  const getUser = async (data) => {
    try {
      const result = await axios.post("login", data);
      console.log(result);
      if (!result.data.data.token) {
        authStore.isInvalid = true;
        authStore.isMessage = result.data.data.message;
      } else {
        // localStorage.setItem("token", result.value.token, "1h");

        authStore.isInvalid = true;
        authStore.isMessage = result.data.data.message;
        VueCookies.set("jwt", result.data.data.token, "1h");
        VueCookies.set("user", result.data.data.user, "1h");
        VueCookies.set("userId", result.data.data.userId, "1h");
        window.location.reload();
      }
    } catch (error) {
      //   console.log(error);
    }
  };
  const logOut = async () => {
    try {
      const result = await axios.post("login", data);
      if (!result.data.data.token) {
        authStore.isInvalid = true;
        authStore.isMessage = result.data.data.message;
      } else {
        authStore.isInvalid = true;
        authStore.isMessage = result.data.data.message;
        VueCookies.set("jwt", result.data.data.token, "1h");
        VueCookies.set("user", result.data.data.user, "1h");
        VueCookies.set("userId", result.data.data.user, "1h");
        await router.push({ name: "dashboard" });
      }
    } catch (error) {}
  };

  return {
    user,
    error,
    getUser,
    logOut,
  };
}
