// adds the saved login token to a request, so the server knows who is logged in
const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("hobbyhubToken")}`,
  },
})

export default authHeaders