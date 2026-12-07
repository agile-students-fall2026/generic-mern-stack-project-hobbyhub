const formatProfile = user => {
    const names = user.name.trim().split(/\s+/)
    return{
        id: user._id.toString(),
        name: {
            first: names[0],
            last: names.slice(1).join(" ")
        },
        login: {
            username: user.username
        },
        picture: {
            large: user.picture || ""
        },
        hobbies: [
            ...user.hobbies
                .filter(hobby => hobby && hobby.name)
                .map(hobby => hobby.name),
            ...(user.profileHobbies || [])
        ],
        privacy: user.privacy
    }
}

export default formatProfile