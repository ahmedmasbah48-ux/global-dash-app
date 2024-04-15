import React, { createContext, useContext, useEffect, useState } from 'react';
import useApiRequest from '@mbs-dev/api-request'
import { apiUrl } from '../helpers/Helpers';


interface UserEmailsContextProps {
  todayEmails: number | undefined
}

const UserEmailsContext = createContext<UserEmailsContextProps>({
  todayEmails: undefined
});

export const useUserEmailsContext = (): UserEmailsContextProps => useContext(UserEmailsContext);

export const UserEmailsContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { apiRequest } = useApiRequest()
  const [todayEmails, setTodayEmails] = useState<number>()

  const getTotalEmails = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/total-emails`,
        method: 'GET',
      })

      setTodayEmails(response.data.totalEmails)

    } catch (error) {
      console.error('Error fetching product data:', error)
    }
  }

  // useEffect(() => {
  //   getTotalEmails()
  // }, [])

  return (
    <>
      <UserEmailsContext.Provider value={{ todayEmails }}>
        {children}
      </UserEmailsContext.Provider>
    </>
  );
};
