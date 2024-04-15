import React, { useEffect } from "react"
import { google } from "googleapis"

const GAReport: React.FC = () => {
    const scopes = "https://www.googleapis.com/auth/analytics.readonly"

    const jwt = new google.auth.JWT(
        process.env.CLIENT_EMAIL!,
        undefined,
        process.env.PRIVATE_KEY!.replace(/\\n/g, "\n"),
        scopes
    )

    const view_id = "Your_View_ID"

    const getViews = async () => {
        try {
            await jwt.authorize()

            const response = await google.analytics("v3").data.ga.get({
                auth: jwt,
                ids: "ga:" + view_id,
                "start-date": "30daysAgo",
                "end-date": "today",
                metrics: "ga:pageviews",
            })

            console.log(response)

        } catch (err) {
            console.log(err)
        }
    }
    

    useEffect(() => {
        getViews()
    }, [])

    return <div>Your Component Content</div>
}



export default GAReport
