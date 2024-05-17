import React, { useEffect, useState } from 'react';
import { KTSVG } from '../../../_metronic/helpers';
import { Link } from 'react-router-dom';
import { apiUrl, languagesImgUrl } from '../../helpers/Helpers';
import { deleteNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers';
import useApiRequest from '@mbs-dev/api-request';
import { LanguageProps } from '../../helpers/Props';

const PromotionList: React.FC = () => {
  const { apiRequest } = useApiRequest();
  const [promotion, setPromotion] = useState<LanguageProps[]>([]);

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/languages.json`,
        method: 'GET',
      });
      setPromotion(response.data);
    } catch (error) {
      console.error('Error fetching promotion data:', error);
      frCustomeErrorNotify();
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const deleteLanguage = async (id: number) => { // Update function name to deleteLanguage
    try {
      const response = await apiRequest({
        route: `${apiUrl}/languages/${id}`, // Corrected endpoint
        method: 'DELETE',
      });
  
      if (response.status === 204) {
        deleteNotify('Language');
        fetchData();
      } else {
        console.error('Delete operation failed:', response);
        frCustomeErrorNotify();
      }
    } catch (error) {
      console.error('Error deleting language:', error);
      frCustomeErrorNotify();
    }
  };

  return (
    <div className={`card`}>
      <div className='card-header border-0 pt-5'>
        <h3 className='card-title align-items-start flex-column'>
          <span className='card-label fw-bold fs-3 mb-1'>Liste Des Languages</span>
        </h3>
        <div className='card-toolbar'>
          <Link to='/language/add-language' className='btn btn-sm btn-light-primary'>
            <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
            Nouvelle Language
          </Link>
        </div>
      </div>
      <div className='card-body py-3'>
        <div className='table-responsive'>
          <table className='table align-middle gs-0 gy-4'>
            <thead>
              <tr className='fw-bold text-muted bg-light'>
                <th className='ps-4 min-w-125px rounded-start'>Image</th>
                <th className='ps-4 min-w-125px'>Label</th>
                <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
              </tr>
            </thead>
            <tbody>
              {promotion.length > 0 &&
                promotion.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className='d-flex align-items-center'>
                        <div className='symbol symbol-40px'>
                          <img src={`${languagesImgUrl}/${item.image}`} className='w-100' alt='' />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className='text-dark text-primary d-block mb-1 fs-6'>{item.label}</span>
                    </td>
                    <td className='text-end'>
                      <Link
                        to={`/language/update-language/${item.id}`}
                        className='btn btn-icon btn-light-primary btn-sm me-3'
                      >
                        <i className='bi bi-pen-fill fs-4'></i>
                      </Link>
                      <button
                        onClick={() => deleteLanguage(item.id)} 
                        className='btn btn-icon btn-light-danger btn-sm'
                      >
                        <i className='bi bi-trash-fill fs-4'></i>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PromotionList;
